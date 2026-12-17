import type { UploadedFile } from "express-fileupload";
import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import env from "../config/env.js";
import FileModel from "../models/file.model.js";
import purchaseHelper from "../helper/purchase.helper.js";
import type { IFile } from "../types/file.type.js";

// Configure Cloudinary
cloudinary.config({
        cloud_name: env.CLOUDINARY.CLOUD_NAME,
        api_key: env.CLOUDINARY.API_KEY,
        api_secret: env.CLOUDINARY.API_SECRET,
});

const upload = async (file: UploadedFile) => {
        try {
                const result: UploadApiResponse = await new Promise((resolve, reject) => {
                        cloudinary.uploader.upload_stream({ folder: 'claira_files', resource_type: "auto" }, (error, result) => {
                                if (error) reject(error);
                                // @ts-ignore
                                resolve(result);
                        }).end(file.data);
                });
                return {
                        uploadId: result.public_id,
                        url: result.secure_url,
                        type: file.mimetype,
                        name: file.name,
                        size: file.size
                };
        } catch (error) {
                console.log("error in upload file::", error);
                throw error;
        }
};

const remove = async (public_id: string) => {
        try {
                await cloudinary.uploader.destroy(public_id);
                return true;
        } catch (error) {
                console.log("error::", error);
                throw error;
        }
};

const addFile = async (userId: string, fileData: UploadedFile) => {
        try {
                // check user plan
                await purchaseHelper.checkUsesAndUpdate(userId);

                const uploadRes = await upload(fileData);
                const newFile = await FileModel.create({
                        mimeType: uploadRes.type,
                        size: uploadRes.size,
                        uploadId: uploadRes.uploadId,
                        url: uploadRes.url,
                        createdBy: userId,
                        name: uploadRes.name,
                });
                const file = await FileModel.findById(newFile._id).select('-createdBy -__v');
                return {
                        message: 'file upload sucessfully!',
                        file: file
                };
        } catch (error) {
                console.log('error::', error)
                throw error
        }
};

const getUploadSignKey = async (userId: string) => {
        try {
                // check user plan
                await purchaseHelper.checkUsesAndUpdate(userId);
                const timestamp = Math.round(Date.now() / 1000);
                const params = { timestamp, folder: "notebook-ai" };
                const signature = cloudinary.utils.api_sign_request(params, env.CLOUDINARY.API_SECRET as string);

                return {
                        ...params,
                        signature: signature,
                        apiKey: env.CLOUDINARY.API_KEY,
                        cloudName: env.CLOUDINARY.CLOUD_NAME,
                }
        } catch (error) {
                console.log('error in sign::', error)
                throw error
        }
};

const addFileInfo = async (userId: string, fileData: Partial<IFile>) => {
        try {
                const newFile = await FileModel.create({ ...fileData, createdBy: userId });
                return {
                        _id: newFile._id
                }
        } catch (error) {
                throw error
        }
}
export default { upload, remove, addFile, getUploadSignKey, addFileInfo }
