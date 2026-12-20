const ApplicationService = {
 sendMessage: async (queue, message) => {
   const connection = await amqp.connect(process.env.RABBITMQ_SERVER);
   const channel = await connection.createChannel();
   await channel.assertQueue('application:jobs', {
     durable: true,
   });
 
   await channel.sendToQueue(queue, Buffer.from(message));
 
   setTimeout(() => {
     connection.close();
   }, 1000);
 },
};
 
export default ApplicationService;