// Made by tests/gi-seeds.js, do not edit: starting poses for gi positions, in GrappleMap's own code for numbers.
const C62 = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const read = s => Float32Array.from({ length: 138 }, (_, i) => (C62.indexOf(s[i * 2]) * 62 + C62.indexOf(s[i * 2 + 1])) / 1000 - (i % 3 === 1 ? 0 : 2));
const made = {}, TEXT = {
  bow: 'vTfsEtsNcZAvxSc4Gwv2ccB8xZeuGduRbpBMDyiEF5A3bUyHBLcaHLD6bMEVJRhhGvK7b8F2FjiaFSJXbmBzGiiYBSM6aGySHAi5BVN9aDx8IfjPA7N6auwQFRdnIzK5eNGZNreUFLFCcqGIJEfdy1CWaHICIBfgCADCbYIMJEfWBQEfh2L5MBjMGOHyb6KGKoeuKJF4hOQILoicQHFXhEL2J7g2MmEYhtHYJQgiIeD4hNG6KAf4HcEvh7FVKwfUFVI5c5ODIKhRRDIIjYP1',
  clock: 'OBdLOmSea6SfMggANKQEerSyNygtOpQdc5SSMeaYSrRcbML8IVesNqLsfuKVCwdVIBDQh4FxGEbJIABxeJDdCXcjGHDHbLFfDrdkF4DCbqGuEDc4GuEJa6G1HqgWKbChgfG2ARg2EVHeaNsNzqaXsQGydNuSAxdSuPG8cvu9zIcJu7Ipa6BOyKa5BNGnfRxcCUeyxsHtfjFRCodJFMIhaYEiA3aYJkGoaMH2Eva9GVFYaGJfFea4HZFhbnJ5GiaJIDElgGAYE4d1GCGIdZII',
  baseball: 'Y6aBD2WoaDAaWNduEmUjduBhWPcaEXT4cmApTUaZK8NlbmBLO9fUJZPyf7GjGDidKVGbiqFCJveLMdIfelGzGqecJqFed6JtGYdiIHFMdfKgG4b9H6FSccK0LxgSHMFLhEIiDigEIkpMaCCJribaxCtgaIDZudaPzRslbJDvtBbXzcush6FcxQhrzjxgccHuyocjDXEZbiLLHvbiG4AmblK6FhcbC3DBdIJTGrdOGKEMecJDGketHQFgebIsFvepIPBybMGUGxcbJzIWcjKH',
  papercutter: 'IhbnwbFHaBtkKodQxYFEdEvqI2dSxtFGcevIK0ceDUBvbWBfJQirA3HdfSBAMBf5JVHqe3JkNrcrG6G1ciFzLRdNKKJaaEILKEdqKZKjaOJkJBcHK0KObWJIKBfEEjJQfSKuI8fRM3qgaAGtwXiMIotTaEHfysgiF5sYbCGFxrhjFWwwhmIbD7i1FgAwb1J5BqcLGyJWbrMbKicbGVFQdhNtIGeyDeJBekLWHMgmGUKvfaLwGYhaGiKRgoLHHPh0GMENb0JdKncHJHMIbMKy',
  loop: 'L4aFvPCjaAvaLudQxFCSd9v0LFcsx4CAcYwNNqbcEFAmbaC6I5epAiFqeszHKRhFGHFRiZHVMmjtKKCPmqITJHgfK2B9lbMQJMfzJWByj8NjIIfvJdBki8N5GWhGCcIehuHHIIfTJME5azzjIVaUBmEUa6CZHcaVEEFnbUBSHMbYDOCjhjEXLDeFIUCbcTKiFFbMKWBPjMLZG7jtMrCtg4IdKMihJNFjjVJpGDhEJCGdiZJnGOg1IvFQiZKCGXhuHiD2eyNREtkoMKFClRKR',
};
export const seed = key => (made[key] ||= { frame: read(TEXT[key]) });
