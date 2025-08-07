import express from "express";

import { addUser, getUsers } from "../controller/user-controller.js";
import { newConversation, getConversation } from "../controller/conversation-controller.js";
import { newMessage, getMessages, updateMessageStatus } from "../controller/message-controller.js"; // added here
import { uploadFile, getImage } from "../controller/image-controller.js";

import upload from '../utils/upload.js';

const route = express.Router();

route.post("/add", addUser);
route.get('/users', getUsers);

route.post('/conversation/add', newConversation);
route.post('/conversation/get', getConversation);

route.post('/message/add', newMessage);
route.get('/message/get/:id', getMessages);
route.patch('/message/status', updateMessageStatus); // 👈 new PATCH route

route.post('/file/upload', upload.single("file"), uploadFile);
route.get('/file/:filename', getImage);

export default route;
