function startofweek(now = new Date()) {
    const d = new Date(now);
    while(d.getDay() !== 1) {
        d.setDate(d.getDate() - 1);
    }
    d.setHours(0 , 0 , 0 , 0);
    return d;
}

function startoflastweek(now = new Date()) {
    const d = startofweek(now);
    d.setDate(d.getDate() - 7);
    return d;
}

function dayname(date) {
    return date.toLocaleDateString('en-US' , {weekday: 'short'});
}

export {startofweek , startoflastweek , dayname};