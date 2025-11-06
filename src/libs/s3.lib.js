const { PutObjectCommand, GetObjectCommand, DeleteObjectCommand, ListObjectsV2Command } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const s3Client = require('../config/s3Client');
const { getFileType } = require('../utils/file.util');
const BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME;

// upload file (from buffer or stream)
async function uploadFile(key, fileBuffer, prefix = '') {
  try {
    if (!fileBuffer) {
      throw new Error('file buffer is required');
    }

    if (!key) {
      throw new Error('key is required');
    }

    if (prefix) {
      key = `${prefix}/${key}`;
    }

    const contentType = getFileType(key);
    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      Body: fileBuffer,
      ContentType: contentType,
    });
    await s3Client.send(command);
    return `${key}`;
  } catch (error) {
    throw new Error(`error on s3 uploadFile: ${error}`);
  }
}

// get file as stream or signed url
async function getSignedUrlForFile(key, expiresInSeconds = 3600) {
  try {
    if (!key) {
      throw new Error('key is required');
    }

    console.log('BUCKET_NAME', BUCKET_NAME);
    console.log('process.env.AWS_REGION', process.env.AWS_REGION);
    console.log('process.env.AWS_ACCESS_KEY_ID', process.env.AWS_ACCESS_KEY_ID);
    console.log('process.env.AWS_SECRET_ACCESS_KEY', process.env.AWS_SECRET_ACCESS_KEY);

    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    });
    return await getSignedUrl(s3Client, command, { expiresIn: expiresInSeconds });
  } catch (error) {
    throw new Error(`error on s3 getSignedUrlForFile: ${error}`);
  }
}

// delete a file
async function deleteFile(key) {
  try {
    if (!key) {
      throw new Error('key is required');
    }

    const command = new DeleteObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    });
    await s3Client.send(command);
    return true;
  } catch (error) {
    throw new Error(`error on s3 deleteFile: ${error}`);
  }
}

// list files in a folder
async function listFiles(prefix = '') {
  try {
    const command = new ListObjectsV2Command({
      Bucket: BUCKET_NAME,
      Prefix: prefix,
    });
    const response = await s3Client.send(command);
    return response.Contents || [];
  } catch (error) {
    throw new Error(`error on s3 listFiles: ${error}`);
  }
}

module.exports = {
  uploadFile,
  getSignedUrlForFile,
  deleteFile,
  listFiles,
};
