function generateTimeSlots() {

    const slots=[];

    for(let hour=0;hour<24;hour++){

        const start=new Date();

        start.setHours(hour,0,0);

        const end=new Date();

        end.setHours((hour+1)%24,0,0);

        const startTime=start.toLocaleTimeString("en-US",{
            hour:"2-digit",
            minute:"2-digit"
        });

        const endTime=end.toLocaleTimeString("en-US",{
            hour:"2-digit",
            minute:"2-digit"
        });

        slots.push(`${startTime} - ${endTime}`);

    }

    return slots;

}

module.exports=generateTimeSlots;
