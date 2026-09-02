const {
    S3Client,
    PutObjectCommand,
    GetObjectCommand,
    DeleteObjectCommand,
    DeleteObjectsCommand,
    ListObjectsV2Command
} = require("@aws-sdk/client-s3");

const {
    getSignedUrl
} = require(
    "@aws-sdk/s3-request-presigner"
);

const { b2 } =
    require("../config/env");

const client = new S3Client({
    region: b2.region,
    endpoint: b2.endpoint,
    credentials: {
        accessKeyId: b2.keyId,
        secretAccessKey: b2.applicationKey
    }
});

async function uploadFile(
    buffer,
    key,
    contentType
) {
    const command =
        new PutObjectCommand({
            Bucket:
                b2.bucketName,
            Key: key,
            Body: buffer,
            ContentType: contentType
        });

    await client.send(command);

    return key;
}

async function getDownloadUrl(key) {
    const command =
        new GetObjectCommand({
            Bucket:
                b2.bucketName,
            Key: key
        });

    return getSignedUrl(
        client,
        command,
        {
            expiresIn: 300
        }
    );
}

async function deleteFile(key) {
    const command =
        new DeleteObjectCommand({
            Bucket:
                b2.bucketName,
            Key: key
        });

    await client.send(command);
}

async function deleteMultipleFiles(keys) {
    if (!keys || keys.length === 0) return;

    if (keys.length === 1) {
        return deleteFile(keys[0]);
    }

    const chunks = [];
    for (let i = 0; i < keys.length; i += 1000) {
        chunks.push(keys.slice(i, i + 1000));
    }

    for (const chunk of chunks) {
        const command = new DeleteObjectsCommand({
            Bucket: b2.bucketName,
            Delete: {
                Objects: chunk.map(k => ({ Key: k }))
            }
        });

        await client.send(command);
    }
}

async function getBucketUsage() {
    try {
        let totalBytes = 0;
        let totalObjects = 0;
        let continuationToken = undefined;

        do {
            const command = new ListObjectsV2Command({
                Bucket: b2.bucketName,
                ContinuationToken: continuationToken
            });

            const response = await client.send(command);

            if (response.Contents) {
                totalObjects += response.Contents.length;
                for (const item of response.Contents) {
                    totalBytes += item.Size || 0;
                }
            }

            continuationToken = response.IsTruncated ? response.NextContinuationToken : undefined;
        } while (continuationToken);

        return {
            totalBytes,
            totalObjects
        };
    } catch (error) {
        console.error("Failed to query Backblaze B2 usage:", error.message);
        return {
            totalBytes: 0,
            totalObjects: 0,
            error: error.message
        };
    }
}

module.exports = {
    uploadFile,
    getDownloadUrl,
    deleteFile,
    deleteMultipleFiles,
    getBucketUsage
};