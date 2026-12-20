import amqp from 'amqplib';

const ApplicationService = {
  connection: null,
  channel: null,

  async connect() {
    if (this.channel) return this.channel;

    const connection = await amqp.connect({
      protocol: 'amqp',
      hostname: process.env.RABBITMQ_HOST,
      port: Number(process.env.RABBITMQ_PORT),
      username: process.env.RABBITMQ_USER,
      password: process.env.RABBITMQ_PASSWORD,
    });

    this.connection = connection;
    this.channel = await connection.createChannel();

    await this.channel.assertQueue('application:jobs', {
      durable: true,
    });

    return this.channel;
  },

  async sendMessage(queue, message) {
    const channel = await this.connect();

    channel.sendToQueue(
      queue,
      Buffer.from(message),
      { persistent: true }
    );
  },

  async close() {
    await this.channel?.close();
    await this.connection?.close();

    this.channel = null;
    this.connection = null;
  },
};

export default ApplicationService;