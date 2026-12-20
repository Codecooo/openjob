import amqp from 'amqplib';
import Listener from './services/listener.js';
import MailSender from './services/mail.js';

const QUEUE = 'application:jobs';

async function startConsumer() {
  const connection = await amqp.connect({
    protocol: 'amqp',
    hostname: process.env.RABBITMQ_HOST,
    port: Number(process.env.RABBITMQ_PORT),
    username: process.env.RABBITMQ_USER,
    password: process.env.RABBITMQ_PASSWORD,
  });

  const channel = await connection.createChannel();

  await channel.assertQueue(QUEUE, {
    durable: true,
  });

  const mailSender = new MailSender();
  const listener = new Listener(mailSender);

  console.log(`Waiting for messages in ${QUEUE}`);

  channel.consume(QUEUE, async (message) => {
    if (!message) return;

    try {
      await listener.listen(message);

      // Acknowledge only after successful email delivery
      channel.ack(message);
    } catch (error) {
      console.error('Failed to process application:', error);

      // Reject failed message without requeueing
      channel.nack(message, false, false);
    }
  });
}

startConsumer().catch(console.error);