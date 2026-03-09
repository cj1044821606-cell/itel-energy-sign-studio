const packager = require('electron-packager');
const pkg = require('../package.json');

const args = process.argv.slice(2);
const getArg = (name, fallback) => {
  const match = args.find((arg) => arg.startsWith(`--${name}=`));
  return match ? match.slice(name.length + 3) : fallback;
};

const platform = getArg('platform', process.platform);
const arch = getArg('arch', 'x64');
const outDir = getArg('out', 'release-electron-packager');

const appName = `Itel Energy Sign Studio v${pkg.version}`;

(async () => {
  try {
    await packager({
      dir: '.',
      name: appName,
      platform,
      arch,
      out: outDir,
      overwrite: true,
      asar: true,
    });
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
})();
