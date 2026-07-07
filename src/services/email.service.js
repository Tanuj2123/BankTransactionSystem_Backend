require('dotenv').config();
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    type: 'OAuth2',
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

// Verify the connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('Error connecting to email server:', error);
  } else {
    console.log('Email server is ready to send messages');
  }
});

// Function to send email
const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"BankTransactionSystem" <${process.env.EMAIL_USER}>`, // sender address
      to, // list of receivers
      subject, // Subject line
      text, // plain text body
      html, // html body
    });

    console.log('Message sent: %s', info.messageId);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

async function sendRegistrationEmail(userEmail,name){
    const subject = "Welcome to BankTransactions! 🎉 Your account is ready.";
    const text = `Hi ${name},Welcome to BankTransactions! We are thrilled to have you with us. 
                Your account has been successfully set up
                If you have any questions or need assistance, our support team is always here to help.
                Best regards,The BankTransactions Team`;
    const html = `<p>Hello ${name},</p><p>Thank you for registering at community. We're excited to have you on board!</p><p>Best regards,<br>The Team</p>`;

    await sendEmail(userEmail,subject,text,html);
}

async function sendTransactionSuccessEmail(userEmail,name,amount,toAccount){
  const subject = "Transaction Successful!";
  const text = `Hello ${name},\n\nYour transaction of $${amount} to account ${toAccount} is successful`;
  const html = `<p>Hello ${name},</p><p>Your transaction of $${amount} to account ${toAccount} is successfull</p>`;

  await sendEmail(userEmail,subject,text,html);
}

async function sendTransactionFailedEmail(userEmail,name,amount,toAccount){
  const subject = "Transaction Failed!";
  const text = `Hello ${name},\n\nYour transaction of $${amount} to account ${toAccount} is Failed`;
  const html = `<p>Hello ${name},</p><p>Your transaction of $${amount} to account ${toAccount} is Failed</p>`;

  await sendEmail(userEmail,subject,text,html);
}

module.exports = {
  sendRegistrationEmail,
  sendTransactionSuccessEmail,
  sendTransactionFailedEmail
};