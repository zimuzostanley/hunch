// Optional Linux mode. Ask the local Tailscale daemon who owns the TCP peer.
// Only an untagged device of the named account can open the site or ask.
import { execFileSync } from 'node:child_process';
import { tailName } from '../site/ask/local.js';
import { get } from 'node:http';
import { networkInterfaces } from 'node:os';

const tailIP = (ip) => /^100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(ip);
function whois(address) {
  return new Promise((resolve, reject) => {
    const path = '/localapi/v0/whois?addr=' + encodeURIComponent(address) + '&proto=tcp';
    const request = get({ socketPath: '/var/run/tailscale/tailscaled.sock', host: 'local-tailscaled.sock', path, signal: AbortSignal.timeout(3000) }, (res) => {
      let data = '';
      res.setEncoding('utf8').on('data', (x) => { data += x; }).on('error', reject).on('end', () => {
        try { resolve(res.statusCode === 200 ? JSON.parse(data) : null); } catch (e) { reject(e); }
      });
    });
    request.on('error', reject);
  });
}

export function privateNetwork(login = process.env.OVERLEARN_TAILSCALE_LOGIN) {
  if (!/^[^\s@]+@[^\s@]+$/.test(login)) throw new Error('Set OVERLEARN_TAILSCALE_LOGIN to your own Tailscale login email.');
  const ip = networkInterfaces().tailscale0?.find((n) => n.family === 'IPv4' && tailIP(n.address))?.address;
  if (!ip) throw new Error('Connect to Tailscale first.');
  const { Self } = JSON.parse(execFileSync('tailscale', ['status', '--json'], { timeout: 5000, maxBuffer: 8 * 1024 * 1024 }));
  const dns = Self.DNSName.replace(/\.$/, '');
  if (!tailName.test(dns) || !Self.TailscaleIPs.includes(ip)) throw new Error('Check your Tailscale device name and address.');
  return { ip, dns, allows: (socket) => allowed(login, socket) };
}

export async function allowed(login, { remoteAddress, remotePort }, lookup = whois) {
  if (!login || !tailIP(remoteAddress)) return false;
  try {
    const { Node: node, UserProfile: user } = await lookup(`${remoteAddress}:${remotePort}`);
    return !node.Tags?.length && node.Addresses.includes(remoteAddress + '/32') &&
      node.User === user.ID && user.LoginName === login;
  } catch { return false; }
}
