document.addEventListener("DOMContentLoaded", () => {

    const uploadForm = document.getElementById("uploadForm");
    const fileInput = document.getElementById("document");
    const uploadMessage = document.getElementById("uploadMessage");
    const documentsContainer = document.getElementById("documents");
    const logoutButton = document.getElementById("logoutButton");






    async function checkAuthentication() {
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
            if (data?.user?.isAdmin) {
                const adminLink = document.getElementById("adminLink");
                if (adminLink) {
                    adminLink.style.display = "inline-flex";
                }
            }

            return true;

        } catch (error) {
            console.error(
                "Authentication check failed:",
                error
            );

            window.location.href = "/login.html";
            return false;
        }
    }






    async function apiRequest(url, options = {}) {

        const response = await fetch(url, {
            ...options,

            credentials: "include",

            headers: {
                ...(options.headers || {})
            }
        });



        if (response.status === 401) {

            window.location.href = "/login.html";

            return null;
        }


        let data = null;

        try {
            data = await response.json();
        } catch {
            data = null;
        }


        if (!response.ok) {

            throw new Error(
                data?.message ||
                "Request failed"
            );
        }


        return data;
    }






    async function loadDocuments() {

        try {

            documentsContainer.innerHTML = `
                <div class="empty-documents">
                    Loading documents...
                </div>
            `;


            const data =
                await apiRequest("/api/documents");


            if (!data) {
                return;
            }


            let documents;

            if (Array.isArray(data)) {

                documents = data;

            } else if (Array.isArray(data.documents)) {

                documents = data.documents;

            } else if (Array.isArray(data.data)) {

                documents = data.data;

            } else {

                documents = [];
            }


            if (documents.length === 0) {

                documentsContainer.innerHTML = `
                    <div class="empty-documents">
                        No documents uploaded yet.
                    </div>
                `;

                return;
            }


            renderDocuments(documents);


        } catch (error) {

            console.error(
                "Failed to load documents:",
                error
            );


            documentsContainer.innerHTML = `
                <div class="empty-documents">
                    Failed to load documents.
                </div>
            `;
        }
    }






    function renderDocuments(documents) {

        documentsContainer.innerHTML = "";


        documents.forEach(doc => {

            const card =
                createDocumentCard(doc);

            documentsContainer.appendChild(card);

        });
    }






    function createDocumentCard(doc) {

        const card =
            document.createElement("div");


        card.className =
            "document-card";


        const name =
            escapeHtml(
                doc.name ||
                "Unnamed document"
            );


        const mimeType =
            escapeHtml(
                doc.mime_type ||
                doc.mimeType ||
                "Unknown file"
            );


        const size =
            formatFileSize(
                Number(doc.size) || 0
            );


        const date =
            formatDate(
                doc.created_at ||
                doc.createdAt
            );


        const documentId =
            encodeURIComponent(
                doc.id
            );


        card.innerHTML = `

            <div class="document-info">

                <div class="document-icon">
                    ${getFileIcon(mimeType)}
                </div>


                <div class="document-details">

                    <h3 title="${name}">
                        ${name}
                    </h3>


                    <p>
                        ${mimeType}
                        ·
                        ${size}
                    </p>


                    <small>
                        ${date}
                    </small>

                </div>

            </div>


            <div class="document-actions">

                <button
                    type="button"
                    class="download-button"
                    data-id="${documentId}">
                    Download
                </button>


                <button
                    type="button"
                    class="delete-button"
                    data-id="${documentId}">
                    Delete
                </button>

            </div>
        `;


        const downloadButton =
            card.querySelector(
                ".download-button"
            );


        const deleteButton =
            card.querySelector(
                ".delete-button"
            );


        downloadButton.addEventListener(
            "click",
            () => downloadDocument(doc.id)
        );


        deleteButton.addEventListener(
            "click",
            () => deleteDocument(doc.id)
        );


        return card;
    }






    uploadForm.addEventListener(
        "submit",
        async event => {

            event.preventDefault();


            if (!fileInput.files.length) {

                showUploadMessage(
                    "Please select a file.",
                    "error"
                );

                return;
            }


            const file =
                fileInput.files[0];


            const formData =
                new FormData();


            formData.append(
                "document",
                file
            );


            try {

                showUploadMessage(
                    "Uploading...",
                    "loading"
                );


                const response =
                    await fetch(
                        "/api/documents/upload",
                        {
                            method: "POST",

                            credentials: "include",

                            body: formData
                        }
                    );


                if (response.status === 401) {

                    window.location.href =
                        "/login.html";

                    return;
                }


                let data = null;


                try {

                    data =
                        await response.json();

                } catch {

                    data = null;
                }


                if (!response.ok) {

                    throw new Error(
                        data?.message ||
                        "Upload failed"
                    );
                }


                fileInput.value = "";


                showUploadMessage(
                    "Document uploaded successfully.",
                    "success"
                );


                await loadDocuments();


            } catch (error) {

                console.error(
                    "Upload failed:",
                    error
                );


                showUploadMessage(
                    error.message ||
                    "Failed to upload document.",
                    "error"
                );
            }
        }
    );






    async function downloadDocument(documentId) {

        try {

            const response =
                await fetch(
                    `/api/documents/${encodeURIComponent(documentId)}/download`,
                    {
                        method: "GET",

                        credentials: "include"
                    }
                );


            if (response.status === 401) {

                window.location.href =
                    "/login.html";

                return;
            }


            if (!response.ok) {

                let message =
                    "Download failed.";


                try {

                    const data =
                        await response.json();

                    message =
                        data.message ||
                        message;

                } catch { }


                throw new Error(message);
            }


            const blob =
                await response.blob();


            const url =
                window.URL.createObjectURL(blob);


            const link =
                document.createElement("a");


            link.href = url;



            const contentDisposition =
                response.headers.get(
                    "Content-Disposition"
                );


            let filename =
                "document";


            if (contentDisposition) {

                const match =
                    contentDisposition.match(
                        /filename="?([^"]+)"?/
                    );


                if (match && match[1]) {
                    filename = match[1];
                }
            }


            link.download = filename;


            document.body.appendChild(link);

            link.click();

            link.remove();


            window.URL.revokeObjectURL(url);


        } catch (error) {

            console.error(
                "Download failed:",
                error
            );


            alert(
                error.message ||
                "Failed to download document."
            );
        }
    }






    async function deleteDocument(documentId) {

        const confirmed =
            window.confirm(
                "Are you sure you want to delete this document?"
            );


        if (!confirmed) {
            return;
        }


        try {

            await apiRequest(
                `/api/documents/${encodeURIComponent(documentId)}`,
                {
                    method: "DELETE"
                }
            );


            await loadDocuments();


            showUploadMessage(
                "Document deleted successfully.",
                "success"
            );


        } catch (error) {

            console.error(
                "Delete failed:",
                error
            );


            alert(
                error.message ||
                "Failed to delete document."
            );
        }
    }






    logoutButton.addEventListener(
        "click",
        async () => {

            try {

                await fetch(
                    "/api/auth/logout",
                    {
                        method: "POST",
                        credentials: "include"
                    }
                );

            } catch (error) {

                console.error(
                    "Logout request failed:",
                    error
                );
            }


            window.location.href =
                "/login.html";
        }
    );






    function showUploadMessage(
        message,
        type
    ) {

        uploadMessage.textContent =
            message;


        uploadMessage.className =
            "upload-message";


        if (type) {

            uploadMessage.classList.add(
                type
            );
        }
    }






    function formatFileSize(bytes) {

        if (!bytes || bytes <= 0) {
            return "0 B";
        }


        const units = [
            "B",
            "KB",
            "MB",
            "GB",
            "TB"
        ];


        const index =
            Math.floor(
                Math.log(bytes) /
                Math.log(1024)
            );


        const safeIndex =
            Math.min(
                index,
                units.length - 1
            );


        const size =
            bytes /
            Math.pow(1024, safeIndex);


        if (safeIndex === 0) {

            return `${size} ${units[safeIndex]}`;
        }


        return `${size.toFixed(2)} ${units[safeIndex]}`;
    }






    function formatDate(dateString) {

        if (!dateString) {
            return "";
        }


        const date =
            new Date(dateString);


        if (
            Number.isNaN(
                date.getTime()
            )
        ) {
            return "";
        }


        return date.toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );
    }






    function getFileIcon(mimeType) {

        const type =
            mimeType.toLowerCase();


        if (type.includes("pdf")) {
            return "📄";
        }


        if (type.startsWith("image/")) {
            return "🖼️";
        }


        if (
            type.includes("word") ||
            type.includes("document")
        ) {
            return "📝";
        }


        if (
            type.includes("excel") ||
            type.includes("spreadsheet")
        ) {
            return "📊";
        }


        if (
            type.includes("powerpoint") ||
            type.includes("presentation")
        ) {
            return "📊";
        }


        if (
            type.includes("zip") ||
            type.includes("compressed")
        ) {
            return "📦";
        }


        if (type.startsWith("video/")) {
            return "🎬";
        }


        if (type.startsWith("audio/")) {
            return "🎵";
        }


        if (type.includes("text")) {
            return "📃";
        }


        return "📁";
    }






    function escapeHtml(value) {

        return String(value)

            .replace(
                /&/g,
                "&amp;"
            )

            .replace(
                /</g,
                "&lt;"
            )

            .replace(
                />/g,
                "&gt;"
            )

            .replace(
                /"/g,
                "&quot;"
            )

            .replace(
                /'/g,
                "&#039;"
            );
    }






    async function initializeDashboard() {

        const authenticated =
            await checkAuthentication();


        if (!authenticated) {
            return;
        }


        await loadDocuments();
    }


    initializeDashboard();

});