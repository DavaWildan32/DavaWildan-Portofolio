const ContactMessage = require('../models/ContactMessage');
const { sendOwnerNotification, sendSenderConfirmation } = require('../config/mailer');

/**
 * Handle incoming contact form submissions.
 * @route POST /api/contact
 */
const handleContactSubmission = async (req, res, next) => {
  try {
    const { name, email, message } = req.body;

    // 1. Save contact message details to MongoDB
    const newMessage = new ContactMessage({
      name,
      email,
      message,
    });
    
    await newMessage.save();
    console.log(`Saved contact message from ${name} (${email}) to MongoDB database.`);

    // 2. Trigger asynchronous email communications
    // We run email delivery in parallel. We wrap them in try-catch so that SMTP failures
    // do not crash the request or block the response after saving to MongoDB.
    let emailsSent = true;
    let emailErrorMsg = '';

    try {
      await Promise.all([
        sendOwnerNotification({ name, email, message }),
        sendSenderConfirmation({ name, email }),
      ]);
      console.log('All contact emails sent successfully.');
    } catch (emailErr) {
      emailsSent = false;
      emailErrorMsg = emailErr.message;
      console.error(`SMTP email delivery failed, but contact form was saved to DB: ${emailErr.message}`);
    }

    // 3. Return response to user
    if (emailsSent) {
      return res.status(201).json({
        success: true,
        message: 'Your message has been sent successfully. We will be in touch shortly!',
        data: {
          id: newMessage._id,
          name: newMessage.name,
          createdAt: newMessage.createdAt,
        },
      });
    } else {
      // Return 201 because the database write succeeded, but include mail status indicator
      return res.status(201).json({
        success: true,
        message: 'Your message was saved successfully, but email notifications encountered a minor issue. We will still review your message!',
        warning: 'Email notification issue: ' + emailErrorMsg,
        data: {
          id: newMessage._id,
          name: newMessage.name,
          createdAt: newMessage.createdAt,
        },
      });
    }
  } catch (error) {
    // Forward error to centralized global error handler
    next(error);
  }
};

module.exports = {
  handleContactSubmission,
};
