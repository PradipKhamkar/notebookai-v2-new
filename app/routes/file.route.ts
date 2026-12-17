import express from "express";
import fileController from "../controller/file.controller.js";
const router = express.Router();

router.post('/upload', fileController.upload);
router.post('/', fileController.addFile);
router.get('/upload/get-sign-key', fileController.getUploadSignKey);
router.post('/add-file', fileController.addFileInfo);

export default router
