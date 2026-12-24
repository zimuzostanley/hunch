// ELF64 records as bytes, and the lines readelf prints for them. Little endian throughout.
import { B, a16, raw, u16, u32, u64 } from './lib.js';

export const ET = { 1: 'REL (Relocatable file)', 2: 'EXEC (Executable file)', 3: 'DYN (Shared object file)', 4: 'CORE (Core file)' }, ETS = { 1: 'REL', 2: 'EXEC', 3: 'DYN', 4: 'CORE' };
export const EM = { 3: 'Intel 80386', 40: 'ARM', 62: 'Advanced Micro Devices X86-64', 183: 'AArch64', 243: 'RISC-V' }, EMS = { 3: 'i386', 40: 'Arm (32-bit)', 62: 'x86-64', 183: 'AArch64', 243: 'RISC-V' };
export const PT = { 0: 'NULL', 1: 'LOAD', 2: 'DYNAMIC', 3: 'INTERP', 4: 'NOTE', 6: 'PHDR', 7: 'TLS', 0x6474e550: 'GNU_EH_FRAME', 0x6474e551: 'GNU_STACK', 0x6474e552: 'GNU_RELRO', 0x6474e553: 'GNU_PROPERTY' };
export const PTN = Object.fromEntries(Object.entries(PT).map(([k, v]) => [v, Number(k)]));
export const STB = ['LOCAL', 'GLOBAL', 'WEAK'], STT = { 0: 'NOTYPE', 1: 'OBJECT', 2: 'FUNC', 3: 'SECTION', 4: 'FILE', 5: 'COMMON', 6: 'TLS', 10: 'IFUNC' }, STV = ['DEFAULT', 'INTERNAL', 'HIDDEN', 'PROTECTED'];
export const DT = { 0: 'NULL', 1: 'NEEDED', 2: 'PLTRELSZ', 3: 'PLTGOT', 4: 'HASH', 5: 'STRTAB', 6: 'SYMTAB', 7: 'RELA', 8: 'RELASZ', 9: 'RELAENT', 10: 'STRSZ', 11: 'SYMENT', 12: 'INIT', 13: 'FINI', 14: 'SONAME', 15: 'RPATH', 16: 'SYMBOLIC', 20: 'PLTREL', 21: 'DEBUG', 22: 'TEXTREL', 23: 'JMPREL', 24: 'BIND_NOW', 25: 'INIT_ARRAY', 26: 'FINI_ARRAY', 27: 'INIT_ARRAYSZ', 28: 'FINI_ARRAYSZ', 29: 'RUNPATH', 30: 'FLAGS', 36: 'RELR', 0x6ffffef5: 'GNU_HASH', 0x6ffffff0: 'VERSYM', 0x6ffffff9: 'RELACOUNT', 0x6ffffffb: 'FLAGS_1', 0x6ffffffe: 'VERNEED', 0x6fffffff: 'VERNEEDNUM' };
export const DTN = Object.fromEntries(Object.entries(DT).map(([k, v]) => [v, Number(k)]));
/** Relocation types by machine: number to name. */
export const RX = { 1: 'R_X86_64_64', 2: 'R_X86_64_PC32', 4: 'R_X86_64_PLT32', 5: 'R_X86_64_COPY', 6: 'R_X86_64_GLOB_DAT', 7: 'R_X86_64_JUMP_SLOT', 8: 'R_X86_64_RELATIVE', 9: 'R_X86_64_GOTPCREL', 10: 'R_X86_64_32', 11: 'R_X86_64_32S', 37: 'R_X86_64_IRELATIVE', 41: 'R_X86_64_GOTPCRELX', 42: 'R_X86_64_REX_GOTPCRELX' };
export const RA = { 257: 'R_AARCH64_ABS64', 261: 'R_AARCH64_PREL32', 275: 'R_AARCH64_ADR_PREL_PG_HI21', 277: 'R_AARCH64_ADD_ABS_LO12_NC', 282: 'R_AARCH64_JUMP26', 283: 'R_AARCH64_CALL26', 286: 'R_AARCH64_LDST64_ABS_LO12_NC', 311: 'R_AARCH64_ADR_GOT_PAGE', 312: 'R_AARCH64_LD64_GOT_LO12_NC', 1024: 'R_AARCH64_COPY', 1025: 'R_AARCH64_GLOB_DAT', 1026: 'R_AARCH64_JUMP_SLOT', 1027: 'R_AARCH64_RELATIVE', 1032: 'R_AARCH64_IRELATIVE' };
export const relName = (arm, t) => (arm ? RA : RX)[t] ?? `type ${t}`;

/** The 64 bytes every ELF64 file starts with. */
export const ehdr = ({ type = 2, machine = 62, entry = 0n, phoff = 64n, shoff = 0n, flags = 0, phnum = 0, shnum = 0, shstrndx = 0, cls = 2, data = 1, osabi = 0 }) => [0x7f, 0x45, 0x4c, 0x46, cls, data, 1, osabi, 0, 0, 0, 0, 0, 0, 0, 0, ...u16(type), ...u16(machine), ...u32(1), ...u64(entry), ...u64(phoff), ...u64(shoff), ...u32(flags), ...u16(64), ...u16(type === 1 ? 0 : 56), ...u16(phnum), ...u16(64), ...u16(shnum), ...u16(shstrndx)];
/** One program header, 56 bytes. flags: R = 4, W = 2, X = 1. */
export const phdr = ({ type, flags, offset = 0n, vaddr = 0n, filesz = 0n, memsz = filesz, align = 0x1000n }) => [...u32(type), ...u32(flags), ...u64(offset), ...u64(vaddr), ...u64(vaddr), ...u64(filesz), ...u64(memsz), ...u64(align)];
/** One symbol, 24 bytes. */
export const sym = ({ name = 0, bind = 1, type = 2, vis = 0, shndx = 0, value = 0n, size = 0n }) => [...u32(name), (bind << 4) | type, vis, ...u16(shndx), ...u64(value), ...u64(size)];
/** One relocation with addend, 24 bytes. */
export const rela = ({ offset, sym: s = 0, type, addend = 0n }) => [...u64(offset), ...u64((B(s) << 32n) | B(type)), ...u64(BigInt.asUintN(64, B(addend)))];
export const dyn = (tag, val) => [...u64(tag), ...u64(val)];
export const flagsText = (f) => `${f & 4 ? 'R' : ' '}${f & 2 ? 'W' : ' '}${f & 1 ? 'E' : ' '}`, perms = (f) => `${f & 4 ? 'r' : '-'}${f & 2 ? 'w' : '-'}${f & 1 ? 'x' : '-'}`;
export const ndx = (n) => (n === 0 ? 'UND' : n === 0xfff1 ? 'ABS' : n === 0xfff2 ? 'COM' : String(n));

// ---------- What readelf prints
/** A line of readelf -l -W, exactly. */
export const phLine = (p) => `  ${(PT[p.type] ?? '?').padEnd(14)} 0x${raw(p.offset, 6)} 0x${a16(p.vaddr)} 0x${a16(p.vaddr)} 0x${raw(p.filesz, 6)} 0x${raw(p.memsz ?? p.filesz, 6)} ${flagsText(p.flags)} 0x${B(p.align).toString(16)}`;
/** A line of readelf -s -W, exactly. */
export const symLine = (i, s) => `${String(i).padStart(6)}: ${a16(s.value ?? 0n)} ${String(s.size ?? 0).padStart(5)} ${(STT[s.type ?? 2]).padEnd(7)} ${STB[s.bind ?? 1].padEnd(6)} ${STV[s.vis ?? 0].padEnd(8)} ${ndx(s.shndx ?? 0).padStart(3)} ${s.text ?? ''}`;
/** A line of readelf -r -W, exactly (the symbol's value and name are the caller's). */
export const relaLine = (arm, e, symValue, name) => { const info = (B(e.sym ?? 0) << 32n) | B(e.type), t = relName(arm, e.type).padEnd(22), ad = B(e.addend ?? 0n); return name === undefined ? `${a16(e.offset)}  ${a16(info)} ${t} ${' '.repeat(16)}  ${ad.toString(16)}`.replace(/\s+([0-9a-f]+)$/, (m, h) => `${' '.repeat(19)}${h}`) : `${a16(e.offset)}  ${a16(info)} ${t} ${a16(symValue)} ${name} ${ad < 0n ? '-' : '+'} ${(ad < 0n ? -ad : ad).toString(16)}`; };
/** The value column of readelf -d for one entry. */
export const dynLine = (tag, val, text) => ` 0x${a16(tag)} ${`(${DT[tag] ?? '?'})`.padEnd(20)} ${text ?? `0x${B(val).toString(16)}`}`;

// ---------- Reading the records back
export const rd = (b, at, k) => { let v = 0n; for (let i = k - 1; i >= 0; i--) v = (v << 8n) | B(b[at + i]); return v; };
export const readSym = (b, at = 0) => ({ name: Number(rd(b, at, 4)), bind: b[at + 4] >> 4, type: b[at + 4] & 15, vis: b[at + 5] & 3, shndx: Number(rd(b, at + 6, 2)), value: rd(b, at + 8, 8), size: rd(b, at + 16, 8) });
export const readRela = (b, at = 0) => { const info = rd(b, at + 8, 8); return { offset: rd(b, at, 8), sym: Number(info >> 32n), type: Number(info & 0xffffffffn), addend: BigInt.asIntN(64, rd(b, at + 16, 8)) }; };
export const readPhdr = (b, at = 0) => ({ type: Number(rd(b, at, 4)), flags: Number(rd(b, at + 4, 4)), offset: rd(b, at + 8, 8), vaddr: rd(b, at + 16, 8), filesz: rd(b, at + 32, 8), memsz: rd(b, at + 40, 8), align: rd(b, at + 48, 8) });
