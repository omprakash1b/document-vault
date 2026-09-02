function errorHandler(
    error,
    req,
    res,
    next
) {

    console.error(error);

    if (
        error.code === "LIMIT_FILE_SIZE"
    ) {

        return res.status(400).json({
            message:
                "File size cannot exceed 10 MB"
        });
    }

    if (
        error.message ===
        "This file type is not allowed"
    ) {

        return res.status(400).json({
            message: error.message
        });
    }

    res.status(500).json({
        message: "Internal server error"
    });
}

module.exports = errorHandler;