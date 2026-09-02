const multer = require("multer");

const allowedTypes = new Set([
    "application/pdf",

    "image/jpeg",
    "image/png",
    "image/webp",

    "application/msword",

    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",

    "application/vnd.ms-excel",

    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",

    "text/plain"
]);


const upload = multer({

    storage: multer.memoryStorage(),

    limits: {
        fileSize: 10 * 1024 * 1024
    },

    fileFilter: (req, file, callback) => {

        if (!allowedTypes.has(file.mimetype)) {

            return callback(
                new Error(
                    "This file type is not allowed"
                )
            );
        }

        callback(null, true);
    }
});


module.exports = upload;