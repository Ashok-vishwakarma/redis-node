const socket = require('socket.io');
const { emit } = require('../routing/sqlQuerytest');
const { json } = require('sequelize');
const { Json } = require('sequelize/lib/utils');

const initializeSocketIo = (server) => {

    const io = socket(server, {
        // HANDLE THE CORSE ISSUE
        cors: {
            origin: ['http://localhost:3000', 'http://localhost:4200']
        }
    })

    io.on('connection', socketEvent => {

        // console.log(socketEvent.id + "/////////////////")
        // Handle all the Events
        socketEvent.on('event', (data) => {
            // create room for an event
            console.log(data)
        });
        socketEvent.on('joinchat', (id) => {
            // create room for an event
            ({ userId, targetedId, message } = id)
            const room = [userId, targetedId].sort().join('_')
            console.log(room + " room_id", message)
            // socket.join(room);
        });


        socketEvent.on('sendmessage', (id) => {
            // create room for an event
            const { firstName, userId, targetedId, message } = id
            const room = [userId, targetedId].sort().join('_')
            // console.log(room + " room_id", message)

            // Make sure the sender joins that room
            socketEvent.join(room);

            // Send actual message (NOT a function)
            io.to(room).emit("newMessage", {
                firstName,
                message,
                from: userId,
                to: targetedId
            })
            
            console.log(firstName + " : " + message)
        }



        );
        socketEvent.on('disconnect', chat => { console.log(chat) });

    })




}


module.exports = { initializeSocketIo }