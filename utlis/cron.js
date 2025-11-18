const cron = require('node-cron');

cron.schedule(" * * * * *" , ()=>{
    console.log("hello mu cron job is wokring now")
})


// there is total 6 * sec , min , hours, day , months, years 
// sec wala star is optional and u can use <crontab> this is the webiste where u can check your time is corect or not 