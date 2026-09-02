const {
    S3Client,
    ListObjectsV2Command
} = require("@aws-sdk/client-s3");

const { b2: config } = require("./env");

console.log("B2 configuration:");
console.log({
    endpoint: config.endpoint,
    region: config.region,
    bucket: config.bucketName,
    keyIdPresent: Boolean(config.keyId),
    applicationKeyPresent: Boolean(config.applicationKey)
});

const b2 = new S3Client({
    endpoint: config.endpoint,
    region: config.region,

    credentials: {
        accessKeyId: config.keyId,
        secretAccessKey: config.applicationKey
    },

    forcePathStyle: true
});

async function testB2Connection() {
    try {
        const result = await b2.send(
            new ListObjectsV2Command({
                Bucket: config.bucketName,
                MaxKeys: 1
            })
        );

        console.log("Backblaze B2 connected");
        console.log(
            `Objects found: ${result.KeyCount || 0}`
        );

        return true;

    } catch (error) {

        console.error("Backblaze B2 connection failed");

        console.error({
            name: error.name,
            message: error.message,
            code: error.Code || error.code,
            statusCode: error.$metadata?.httpStatusCode,
            requestId: error.$metadata?.requestId
        });

        return false;
    }
}

module.exports = {
    b2,
    testB2Connection
};