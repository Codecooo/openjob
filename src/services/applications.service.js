import amqp from 'amqplib';

function getRabbitMqConfig() {
  if (process.env.AMQP_URL) {
    return process.env.AMQP_URL;
  }

  const rawHost = process.env.RABBITMQ_HOST || 'localhost';
  const hostname = rawHost.startsWith('amqp://') || rawHost.startsWith('amqps://')
    ? new URL(rawHost).hostname
    : rawHost;

  return {
    protocol: 'amqp',
    hostname,
    port: Number(process.env.RABBITMQ_PORT) || 5672,
    username: process.env.RABBITMQ_USER || 'guest',
    password: process.env.RABBITMQ_PASSWORD || 'guest',
  };
}

const ApplicationService = {
  connection: null,
  channel: null,

  async connect() {
    if (this.channel) return this.channel;

    const connection = await amqp.connect(getRabbitMqConfig());
    connection.on('error', () => {
      this.connection = null;
      this.channel = null;
    });
    connection.on('close', () => {
      this.connection = null;
      this.channel = null;
    });

    this.connection = connection;
    this.channel = await connection.createChannel();
    this.channel.on('close', () => {
      this.channel = null;
    });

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