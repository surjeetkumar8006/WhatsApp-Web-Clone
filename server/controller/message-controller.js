import Message from "../model/Message.js"
import Conversation from "../model/Conversation.js";

export const newMessage = async (request, response) => {
    try {
        const newMessage = new Message(request.body);

        await newMessage.save();
        await Conversation.findByIdAndUpdate(request.body.conversationId, {message: request.body.text});

        return response.status(200).json('Message has been sent successfully');
    } catch (error) {
        return response.status(500).json(error.message);
    }
}

export const getMessages = async (request, response) => {
    try {
        const messages = await Message.find({conversationId: request.params.id});
        return response.status(200).json(messages);
    } catch (error) {
        return response.status(500).json(error.message);
    }
}
export const updateMessageStatus = async (req, res) => {
    try {
        const { meta_msg_id, status } = req.body;

        if (!meta_msg_id || !status) {
            return res.status(400).json({ error: "meta_msg_id and status are required" });
        }

        const updated = await Message.findOneAndUpdate(
            { meta_msg_id },
            { $set: { status } },
            { new: true }
        );

        if (!updated) {
            return res.status(404).json({ error: "Message not found" });
        }

        return res.status(200).json({ message: "Status updated", data: updated });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};
