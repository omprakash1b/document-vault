const express = require("express");

const authenticate =
    require(
        "../middleware/auth.middleware"
    );

const upload =
    require(
        "../middleware/upload.middleware"
    );

const {
    uploadDocument,
    listDocuments,
    downloadDocument,
    deleteDocument
} = require(
    "../controllers/document.controller"
);


const router =
    express.Router();


router.use(
    authenticate
);


router.get(
    "/",
    listDocuments
);


router.post(
    "/upload",
    upload.single("document"),
    uploadDocument
);


router.get(
    "/:id/download",
    downloadDocument
);


router.delete(
    "/:id",
    deleteDocument
);


module.exports = router;