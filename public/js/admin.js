document.addEventListener("DOMContentLoaded", () => {

    const usersTableBody = document.getElementById("usersTableBody");
    const searchInput = document.getElementById("searchInput");
    const filterPills = document.getElementById("filterPills");
    const logoutButton = document.getElementById("logoutButton");
    const toast = document.getElementById("toast");

    const statTotalUsers = document.getElementById("statTotalUsers");
    const statActiveUsers = document.getElementById("statActiveUsers");
    const statBlockedUsers = document.getElementById("statBlockedUsers");
    const statTotalDocs = document.getElementById("statTotalDocs");
    const statAivenSize = document.getElementById("statAivenSize");
    const statB2Size = document.getElementById("statB2Size");

    const countAll = document.getElementById("countAll");
    const countActive = document.getElementById("countActive");
    const countBlocked = document.getElementById("countBlocked");
    const countAdmin = document.getElementById("countAdmin");

    let allUsers = [];
    let currentFilter = "all";
    let searchQuery = "";
    let currentUserId = null;
    let toastTimeout = null;

    function showToast(message, type = "success") {
        if (toastTimeout) {
            clearTimeout(toastTimeout);
        }

        toast.textContent = message;
        toast.className = `toast toast-${type} show`;

        toastTimeout = setTimeout(() => {
            toast.className = "toast";
        }, 3800);
    }

    function escapeHtml(value) {
        return String(value || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    function formatDate(dateString) {
        if (!dateString) return "—";
        const date = new Date(dateString);
        if (Number.isNaN(date.getTime())) return "—";

        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    function formatFileSize(bytes) {
        const num = Number(bytes);
        if (!num || num <= 0) return "0 B";

        const units = ["B", "KB", "MB", "GB", "TB"];
        const i = Math.floor(Math.log(num) / Math.log(1024));
        const safeIndex = Math.min(i, units.length - 1);
        const val = num / Math.pow(1024, safeIndex);

        if (safeIndex === 0) return `${val} B`;
        return `${val.toFixed(2)} ${units[safeIndex]}`;
    }

    async function checkAdminAuth() {
        try {
            const response = await fetch("/api/auth/me", {
                method: "GET",
                credentials: "include"
            });

            if (!response.ok) {
                window.location.href = "/login.html";
                return false;
            }

            const data = await response.json();
            const user = data.user;

            if (!user || !user.isAdmin) {
                window.location.href = "/dashboard.html";
                return false;
            }

            currentUserId = user.id;
            return true;

        } catch (error) {
            console.error("Auth check failed:", error);
            window.location.href = "/login.html";
            return false;
        }
    }

    async function loadStats() {
        try {
            const response = await fetch("/api/admin/stats", {
                method: "GET",
                credentials: "include"
            });

            if (!response.ok) return;

            const stats = await response.json();

            if (statTotalUsers) statTotalUsers.textContent = Number(stats.total_users || 0).toLocaleString();
            if (statActiveUsers) statActiveUsers.textContent = Number(stats.active_users || 0).toLocaleString();
            if (statBlockedUsers) statBlockedUsers.textContent = Number(stats.blocked_users || 0).toLocaleString();
            if (statTotalDocs) statTotalDocs.textContent = Number(stats.total_documents || 0).toLocaleString();

            if (statAivenSize) {
                statAivenSize.textContent = stats.aiven_db_size || formatFileSize(stats.aiven_db_bytes || 0);
            }

            if (statB2Size) {
                const b2Bytes = Number(stats.b2_bytes || 0);
                statB2Size.textContent = formatFileSize(b2Bytes);
            }

        } catch (error) {
            console.error("Failed to load admin stats:", error);
        }
    }

    async function loadUsers() {
        try {
            const response = await fetch("/api/admin/users", {
                method: "GET",
                credentials: "include"
            });

            if (response.status === 401) {
                window.location.href = "/login.html";
                return;
            }

            if (response.status === 403) {
                window.location.href = "/dashboard.html";
                return;
            }

            if (!response.ok) {
                throw new Error("Failed to retrieve users");
            }

            allUsers = await response.json();
            updatePillCounts();
            renderTable();

        } catch (error) {
            console.error("Failed to load users:", error);
            usersTableBody.innerHTML = `
                <tr>
                    <td colspan="7">
                        <div class="empty-state">
                            <div class="empty-icon">⚠️</div>
                            <div class="empty-text">${escapeHtml(error.message || "Failed to load users.")}</div>
                        </div>
                    </td>
                </tr>
            `;
        }
    }

    function updatePillCounts() {
        const total = allUsers.length;
        const active = allUsers.filter(u => !u.is_blocked).length;
        const blocked = allUsers.filter(u => u.is_blocked).length;
        const admin = allUsers.filter(u => u.is_admin).length;

        if (countAll) countAll.textContent = total;
        if (countActive) countActive.textContent = active;
        if (countBlocked) countBlocked.textContent = blocked;
        if (countAdmin) countAdmin.textContent = admin;
    }

    function renderTable() {
        const query = searchQuery.toLowerCase().trim();

        const filtered = allUsers.filter(user => {
            const email = (user.email || "").toLowerCase();
            const matchesSearch = !query || email.includes(query);

            if (!matchesSearch) return false;

            if (currentFilter === "active") return !user.is_blocked;
            if (currentFilter === "blocked") return user.is_blocked;
            if (currentFilter === "admin") return user.is_admin;

            return true;
        });

        if (filtered.length === 0) {
            usersTableBody.innerHTML = `
                <tr>
                    <td colspan="7">
                        <div class="empty-state">
                            <div class="empty-icon">🔍</div>
                            <div class="empty-text">No users found matching your criteria.</div>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        usersTableBody.innerHTML = "";

        filtered.forEach(user => {
            const tr = document.createElement("tr");
            if (user.is_blocked) {
                tr.classList.add("row-blocked");
            }

            const email = escapeHtml(user.email);
            const initial = (user.email || "U").charAt(0).toUpperCase();
            const isSelf = user.id === currentUserId;
            const docCount = Number(user.document_count || 0);
            const storageFormatted = formatFileSize(Number(user.storage_bytes || 0));
            const joinedDate = formatDate(user.created_at);

            tr.innerHTML = `
                <td>
                    <div class="user-cell">
                        <div class="user-avatar">${initial}</div>
                        <div class="user-meta">
                            <span class="user-name">${email}</span>
                            ${isSelf ? '<span class="user-you">You</span>' : ''}
                        </div>
                    </div>
                </td>
                <td>
                    ${user.is_blocked
                        ? '<span class="badge badge-blocked">Blocked</span>'
                        : '<span class="badge badge-active">Active</span>'
                    }
                </td>
                <td>
                    ${user.is_admin
                        ? '<span class="badge badge-admin">Admin</span>'
                        : '<span class="badge badge-user">User</span>'
                    }
                </td>
                <td>
                    <span class="docs-count">📄 ${docCount}</span>
                </td>
                <td>
                    <span class="storage-badge">💾 ${storageFormatted}</span>
                </td>
                <td>
                    <span class="date-text">${joinedDate}</span>
                </td>
                <td>
                    <div class="action-buttons">
                        ${user.is_blocked
                            ? `<button
                                    type="button"
                                    class="btn-action btn-allow ${isSelf ? 'btn-disabled' : ''}"
                                    data-id="${user.id}"
                                    data-action="allow"
                                    ${isSelf ? 'disabled' : ''}
                                >
                                    ✓ Allow
                               </button>`
                            : `<button
                                    type="button"
                                    class="btn-action btn-block ${isSelf ? 'btn-disabled' : ''}"
                                    data-id="${user.id}"
                                    data-action="block"
                                    ${isSelf ? 'disabled' : ''}
                                >
                                    🚫 Block
                               </button>`
                        }

                        <button
                            type="button"
                            class="btn-action btn-role ${isSelf ? 'btn-disabled' : ''}"
                            data-id="${user.id}"
                            data-action="toggle-role"
                            data-is-admin="${user.is_admin}"
                            ${isSelf ? 'disabled' : ''}
                            title="${user.is_admin ? 'Demote to regular user' : 'Promote to administrator'}"
                        >
                            ${user.is_admin ? 'Demote' : 'Make Admin'}
                        </button>

                        <button
                            type="button"
                            class="btn-action btn-delete ${isSelf ? 'btn-disabled' : ''}"
                            data-id="${user.id}"
                            data-action="delete"
                            ${isSelf ? 'disabled' : ''}
                            title="Permanently delete user and their cloud files"
                        >
                            🗑️ Delete
                        </button>
                    </div>
                </td>
            `;

            usersTableBody.appendChild(tr);
        });

        attachActionListeners();
    }

    function attachActionListeners() {
        const buttons = usersTableBody.querySelectorAll(".btn-action");

        buttons.forEach(button => {
            button.addEventListener("click", async (e) => {
                const target = e.currentTarget;
                const userId = target.getAttribute("data-id");
                const action = target.getAttribute("data-action");

                if (!userId) return;

                if (action === "block") {
                    await handleBlockToggle(userId, true, target);
                } else if (action === "allow") {
                    await handleBlockToggle(userId, false, target);
                } else if (action === "toggle-role") {
                    const currentAdmin = target.getAttribute("data-is-admin") === "true";
                    await handleRoleToggle(userId, !currentAdmin, target);
                } else if (action === "delete") {
                    await handleDeleteUser(userId, target);
                }
            });
        });
    }

    async function handleBlockToggle(userId, shouldBlock, button) {
        const user = allUsers.find(u => u.id === userId);
        const email = user ? user.email : "user";

        if (shouldBlock) {
            const confirmed = window.confirm(`Are you sure you want to BLOCK ${email}?\nThey will immediately lose access to their document vault.`);
            if (!confirmed) return;
        }

        button.disabled = true;
        button.textContent = "Processing...";

        try {
            const response = await fetch(`/api/admin/users/${encodeURIComponent(userId)}/block`, {
                method: "PATCH",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ blocked: shouldBlock })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to update block status");
            }

            if (user) {
                user.is_blocked = shouldBlock;
            }

            showToast(data.message, shouldBlock ? "error" : "success");
            updatePillCounts();
            renderTable();
            loadStats();

        } catch (error) {
            console.error("Block action failed:", error);
            showToast(error.message || "Action failed", "error");
            renderTable();
        }
    }

    async function handleRoleToggle(userId, makeAdmin, button) {
        const user = allUsers.find(u => u.id === userId);
        const email = user ? user.email : "user";

        const confirmed = window.confirm(
            makeAdmin
                ? `Promote ${email} to Administrator?\nThey will have full access to block and manage users.`
                : `Revoke administrator privileges for ${email}?`
        );

        if (!confirmed) return;

        button.disabled = true;
        button.textContent = "Updating...";

        try {
            const response = await fetch(`/api/admin/users/${encodeURIComponent(userId)}/role`, {
                method: "PATCH",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ isAdmin: makeAdmin })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to update role");
            }

            if (user) {
                user.is_admin = makeAdmin;
            }

            showToast(data.message, "success");
            updatePillCounts();
            renderTable();
            loadStats();

        } catch (error) {
            console.error("Role update failed:", error);
            showToast(error.message || "Action failed", "error");
            renderTable();
        }
    }

    async function handleDeleteUser(userId, button) {
        const user = allUsers.find(u => u.id === userId);
        const email = user ? user.email : "user";
        const docCount = user ? user.document_count : 0;
        const storageText = user ? formatFileSize(user.storage_bytes) : "0 B";

        const confirmed = window.confirm(
            `⚠️ PERMANENT DELETION WARNING ⚠️\n\n` +
            `Are you sure you want to completely DELETE user "${email}"?\n\n` +
            `This will:\n` +
            `• Delete their account from Aiven database\n` +
            `• Delete all their files from Backblaze B2 (${docCount} files, ${storageText})\n` +
            `• Delete all their folders and access tokens\n\n` +
            `This action CANNOT be undone!`
        );

        if (!confirmed) return;

        button.disabled = true;
        button.textContent = "Deleting...";

        try {
            const response = await fetch(`/api/admin/users/${encodeURIComponent(userId)}`, {
                method: "DELETE",
                credentials: "include"
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to delete user");
            }

            allUsers = allUsers.filter(u => u.id !== userId);

            showToast(data.message || `User ${email} deleted`, "success");
            updatePillCounts();
            renderTable();
            loadStats();

        } catch (error) {
            console.error("Delete action failed:", error);
            showToast(error.message || "Failed to delete user", "error");
            renderTable();
        }
    }

    searchInput.addEventListener("input", (e) => {
        searchQuery = e.target.value;
        renderTable();
    });

    filterPills.addEventListener("click", (e) => {
        const pill = e.target.closest(".pill-btn");
        if (!pill) return;

        filterPills.querySelectorAll(".pill-btn").forEach(p => p.classList.remove("active"));
        pill.classList.add("active");

        currentFilter = pill.getAttribute("data-filter") || "all";
        renderTable();
    });

    logoutButton.addEventListener("click", async () => {
        try {
            await fetch("/api/auth/logout", {
                method: "POST",
                credentials: "include"
            });
        } catch (error) {
            console.error("Logout failed:", error);
        }
        window.location.href = "/login.html";
    });

    async function init() {
        const isAuthed = await checkAdminAuth();
        if (!isAuthed) return;

        await Promise.all([
            loadStats(),
            loadUsers()
        ]);
    }

    init();

});
