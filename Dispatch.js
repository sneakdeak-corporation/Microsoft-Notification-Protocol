// MSNP Server By NikDev
import net from 'net'

const msnp = net.createServer((socket) => {
    let buffer = '';

    socket.on('data', (data) => {
        buffer += data.toString();

        let newlineindex;
        while ((newlineindex = buffer.indexOf('\r\n')) !== -1) {
            const line = buffer.substring(0, newlineindex);
            buffer = buffer.substring(newlineindex + 2);

            if (line.trim()) {
                console.log('>> ' + line);
                msnp_commands(socket, line);
            };
        };
    });

    socket.on('close', () => {
        console.log('\nMSN Messenger Disconnected\n');
    })
});

function msnp_commands(socket, line) {
    const parts = line.split(' ');
    const msnp_commands = parts[0];
    const trID = parts[1];

    switch (msnp_commands) {
        case 'VER':
            const ver = `VER ${trID} MSNP7 MSNP6 MSNP5 MSNP4 MSNP3 MSNP2\r\n`;
            socket.write(ver);
            console.log('<< ' + ver.trim());
        break;

        case 'INF':
            const inf = `INF ${trID} MD5\r\n`;
            socket.write(inf);
            console.log('<< ' + inf.trim());
        break;

        case 'USR':
            const Notification_host = '127.0.0.1';
            const Notification_port = 1864;

            const xfr = `XFR ${trID} NS ${Notification_host}:${Notification_port}\r\n`;
            socket.write(xfr);
            console.log('<< ' + xfr.trim());
        break;
    };
};

const MSNPConfig = {
    host: '127.0.0.1',
    port: 1863
};

msnp.listen(MSNPConfig.port, MSNPConfig.host, () => {
    console.log('MSNP Server is running on: ' + `tcp://${MSNPConfig.host}:${MSNPConfig.port}\n`);
})