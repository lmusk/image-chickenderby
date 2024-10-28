import 'pixi-spine';
import express from 'express';
import * as bodyParser from 'body-parser';
import { GameService } from './game';
import { log } from './utils';
import { config } from './config';
import { updateGitInfo } from './gitInfo';

const app = express();
const server = require('http').Server(app);

app.use(express.static(__dirname + '/public'));
app.use(bodyParser.json());

app.post('/chickens', async (req, res) => {
  const size = Math.min(req.body.size ? Number(req.body.size) : config.DEFAULT_IMAGE_SIZE, config.MAX_IMAGE_SIZE);
  const chicken = req.body.chicken;
  const clothings = req.body.clothings || [];

  try {

    if (!chicken) {
      throw new Error('Please provide chicken info');
    }

    const img = await GameService.generateChickenImage(chicken, clothings, size);

    res.writeHead(200, {
      'Content-Type': 'image/png',
      'Content-Length': img.length,
    });
    res.end(img);
  } catch (err) {
    log.info({
      func: 'chickenImage',
      chicken,
      clothings,
      size,
      err,
    }, 'Chicken Image Generation Error');

    res.status(400).json({
      message: err.message || 'Failed generating chicken image',
    });
  }
});

app.get('/git-info', async (req, res) => {
  try {
    const serverGitInfo = require(`./${config.SERVER_GIT_JSON}`);

    log.info({
      func: 'GET/git-info',
      serverGitInfo,
    }, 'Get Git Info');

    res.json({
      server: serverGitInfo,
      spineVersion: config.SPINE_VERSION,
    });
  } catch (err: any) {
    res.status(400).json({
      message: err.message,
    });
  }
});

server.listen(config.PORT, async function () {
  try {
    updateGitInfo(config.SERVER_GIT_JSON);

    await GameService.init();
    console.log(`Listening on ${server.address().port}`);

    if (process.pid) {
      console.log('This process is your pid ' + process.pid);
    }
  } catch (err) {
    console.log('Failed load resources', err);
    process.exit();
  }
});
