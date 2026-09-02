const crypto = require("crypto");

const {
    uploadFile,
    getDownloadUrl,
    deleteFile
} = require("../services/b2.service");

const {
    createDocument,
    getUserDocuments,
    getDocument,
    removeDocument
} = require("../services/document.service");


async function uploadDocument(
    req,
    res,
    next
) {

    try {

        if (!req.file) {

            return res.status(400).json({
                message:
                    "No document selected"
            });
        }

        const userId =
            req.user.userId;

        const extension =
            req.file.originalname
                .split(".")
                .pop()
                .toLowerCase();

        const storageKey =
            `users/${userId}/${crypto.randomUUID()}.${extension}`;


        await uploadFile(
            req.file.buffer,
            storageKey,
            req.file.mimetype
        );


        try {

            const document =
                await createDocument({

                    userId,

                    folderId:
                        req.body.folderId,

                    name:
                        req.file.originalname,

                    storageKey,

                    mimeType:
                        req.file.mimetype,

                    size:
                        req.file.size
                });

            res.status(201).json({
                message:
                    "Document uploaded",

                document
            });

        } catch (databaseError) {

            await deleteFile(
                storageKey
            );

            throw databaseError;
        }

    } catch (error) {

        next(error);
    }
}


async function listDocuments(
    req,
    res,
    next
) {

    try {

        const documents =
            await getUserDocuments(
                req.user.userId
            );

        res.json(documents);

    } catch (error) {

        next(error);
    }
}


async function downloadDocument(
    req,
    res,
    next
) {

    try {

        const document =
            await getDocument(
                req.params.id,
                req.user.userId
            );

        if (!document) {

            return res.status(404).json({
                message:
                    "Document not found"
            });
        }

        const url =
            await getDownloadUrl(
                document.storage_key
            );

        res.json({
            url
        });

    } catch (error) {

        next(error);
    }
}


async function deleteDocument(
    req,
    res,
    next
) {

    try {

        const document =
            await getDocument(
                req.params.id,
                req.user.userId
            );

        if (!document) {

            return res.status(404).json({
                message:
                    "Document not found"
            });
        }


        await deleteFile(
            document.storage_key
        );


        await removeDocument(
            req.params.id,
            req.user.userId
        );


        res.json({
            message:
                "Document deleted"
        });

    } catch (error) {

        next(error);
    }
}


module.exports = {
    uploadDocument,
    listDocuments,
    downloadDocument,
    deleteDocument
};