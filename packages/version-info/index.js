import { existsSync } from 'node:fs';
import { join, parse } from 'node:path';
import { cwd } from 'node:process';
import { readFile } from 'node:fs/promises';

const findFile = (file) => {
    let dir = cwd();

    while (dir !== parse(dir).root) {
        if (existsSync(join(dir, file))) {
            return dir;
        }

        dir = join(dir, '../');
    }
};

const root = findFile('.git');
const pack = findFile('package.json');

const readGit = async (filename) => {
    if (!root) {
        return '';
    }
    try {
        return await readFile(join(root, filename), 'utf8');
    } catch {
        return '';
    }
};

export const getCommit = async () => {
    const raw = await readGit('.git/logs/HEAD');
    return (
        raw
            ?.split('\n')
            ?.filter(String)
            ?.pop()
            ?.split(' ')[1] || '00000000'
    );
};

export const getBranch = async () => {
    const raw = await readGit('.git/HEAD');
    return raw?.replace(/^ref: refs\/heads\//, '')?.trim() || 'main';
};

export const getRemote = async () => {
    return 'phireox/w8n';
};

export const getVersion = async () => {
    if (!pack) {
        return '1.0.0';
    }

    const { version } = JSON.parse(
        await readFile(join(pack, 'package.json'), 'utf8')
    );

    return version || '1.0.0';
};
