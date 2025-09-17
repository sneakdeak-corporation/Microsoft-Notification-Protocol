import net from 'net'
import mysql from 'mysql2'

const MySQL = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'msn_users'
})

MySQL.connect((err) => {
    if (err) {
        console.error('[MySQL] Error MySQL Connection: ' + err + '\n');
    } else {
        console.log('[MySQL] Successful MySQL Connection\n');
    }
})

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
            const method = parts[2];
            const stage = parts[3];

            if (method === 'MD5' && stage === 'I') {
                const email = parts[4];
                socket.email = email;
                const challenge = '11.11';

                const usr_challenge = `USR ${trID} ${method} S ${challenge}\r\n`;
                socket.write(usr_challenge);
                console.log('<< ' + usr_challenge);
            };

            if (method === 'MD5' && stage === 'S') {
                const HashPassword = parts[4];

                MySQL.query(
                    'SELECT DisplayName, Email, Password FROM users WHERE email = ?',
                    [socket.email],
                    (err, msn_users) => {
                        if (err) {
                            console.error('[MySQL] Error MySQL Request: ' + err);
                            return;
                        }

                        const msn_user = msn_users[0];

                        // if msn_user not found
                        if (!msn_user) {
                            console.log('User not found');
                            const user_not_found = `911 ${trID}\r\n`;
                            socket.write(user_not_found);
                            console.log('<< ' + user_not_found.trim());
                            return;
                        }

                        // if password incorrent
                        if (msn_user.Password !== HashPassword) {
                            console.log('Password incorrent');
                            const incorrent_password = `911 ${trID}\r\n`;
                            socket.write(incorrent_password);
                            console.log('<< ' + incorrent_password.trim());
                            return;
                        }
                        
                        const usr_ok = `USR ${trID} OK ${socket.email} ${msn_user.DisplayName}\r\n`;
                        socket.write(usr_ok);
                        console.log('<< ' + usr_ok.trim());
                    }
                )
            }
        break;

        case 'SYN':
            MySQL.query(
                'SELECT ListVersion FROM users WHERE email = ?',
                [socket.email],
                (err, msn_users) => {
                    if (err) {
                        console.error('[MySQL] Error MySQL Request: ' + err);
                    }

                    const msn_user = msn_users[0];

                    const syn = `SYN ${trID} ${msn_user.ListVersion}\r\n`;
                    socket.write(syn);
                    console.log('<< ' + syn.trim());
                }
            )
        break;

        case 'CHG':
            const status = parts[2];
            socket.status = status;

            const chg = `CHG ${trID} ${status}\r\n`;
            socket.write(chg);
            console.log('<< ' + chg.trim());
        break;

        case 'CVR':
            const msn_ver = '4.5.0127'
            const msn_url = `http://sneakdeak.fun`;

            const cvr = `CVR ${trID} ${msn_ver} ${msn_ver} ${msn_ver} ${msn_url} ${msn_url}\r\n`;
            socket.write(cvr);
            console.log('<< ' + cvr.trim());
        break;
    }
}

const MSNPConfig = {
    host: '127.0.0.1',
    port: 1864
};

msnp.listen(MSNPConfig.port, MSNPConfig.host, () => {
    console.log('MSNP Server is running on: ' + `tcp://${MSNPConfig.host}:${MSNPConfig.port}\n`);
})