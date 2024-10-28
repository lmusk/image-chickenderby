import * as PIXI from '@pixi/node';
import { Spine } from 'pixi-spine';
import { config } from './config';
import { log } from './utils';
import { asyncLock } from './utils/asyncLock';

export class GameService {
  static isLoaded = false;
  static resources: any;
  static app: PIXI.Application;

  static async init(): Promise<void> {
    PIXI.Assets.add('chicken', 'assets/spine/ChickenDerby_Animation.skel');
    PIXI.Assets.add('Amethyst', 'assets/images/chickenBackground/backgroundAmethyst.png');
    PIXI.Assets.add('Autumn', 'assets/images/chickenBackground/backgroundAutumn.png');
    PIXI.Assets.add('Flesh', 'assets/images/chickenBackground/backgroundFlesh.png');
    PIXI.Assets.add('Lava', 'assets/images/chickenBackground/backgroundLava.png');
    PIXI.Assets.add('Lilac', 'assets/images/chickenBackground/backgroundLilac.png');
    PIXI.Assets.add('Ocean', 'assets/images/chickenBackground/backgroundOcean.png');
    PIXI.Assets.add('Spring', 'assets/images/chickenBackground/backgroundSpring.png');
    PIXI.Assets.add('Stone', 'assets/images/chickenBackground/backgroundStone.png');
    PIXI.Assets.add('Summer', 'assets/images/chickenBackground/backgroundSummer.png');
    PIXI.Assets.add('Winter', 'assets/images/chickenBackground/backgroundWinter.png');
    this.resources = await PIXI.Assets.load(['chicken', 'Amethyst', 'Autumn', 'Flesh', 'Lava', 'Lilac', 'Ocean', 'Spring', 'Stone', 'Summer', 'Winter']);
    this.app = new PIXI.Application({ backgroundColor: 'transparent', width: config.DEFAULT_IMAGE_SIZE, height: config.DEFAULT_IMAGE_SIZE });
    this.isLoaded = true;
  }

  static getRatio(size: number) {
    return size / 250;
  }

  static async generateChickenImage(chicken: any, clothings: any[], size: number = config.DEFAULT_IMAGE_SIZE) {
    try {
      return asyncLock('generate-chicken-element', async () => {
        return this.setChickenData(chicken, clothings, size);
      });
    } catch (err) {
      log.error({
        func: 'generateChickenImage',
        chicken,
        clothings,
        size,
      });

      throw err;
    }
  }

  static setChickenData(chicken: any, clothings: any[], size: number) {
    let background: PIXI.Sprite;
    let spine: Spine;
    try {
      this.app.renderer.resize(size, size);

      background = new PIXI.Sprite(GameService.resources[chicken.background]);

      background.x = this.app.renderer.width / 2;
      background.y = this.app.renderer.height / 2;
      background.width = this.app.renderer.width;
      background.height = this.app.renderer.height;
      // // Rotate around the center
      background.anchor.x = 0.5;
      background.anchor.y = 0.5;
      this.app.stage.addChild(background);

      const ratio = this.getRatio(size);
      spine = this.app.stage.addChild(new Spine(GameService.resources.chicken.spineData));

      spine.position.set(135 * ratio, 235 * ratio);
      spine.scale.set(0.12 * ratio);
      spine.state.setAnimation(0, 'Idle_Animation', true);

      this.setAttributes(spine, chicken, clothings);

      const image = this.getImage(this.app);

      return image;
    } catch (err) {
      throw err;
    } finally {
      background && background.destroy();
      spine && spine.destroy();
    }
  }

  static getImage(app: PIXI.Application) {
    const base64Image = (app.renderer as any).extract
      .canvas(app.stage)
      .toDataURL('image/png');

    const base64Data = base64Image.replace(/^data:image\/png;base64,/, '');
    const img = Buffer.from(base64Data, 'base64');

    return img;
  }

  static unsetWearables(spine: Spine) {
    this.setBody(spine, '#N/A');
    this.setNecklace(spine, '#N/A');
    this.setGlasses(spine, '#N/A');
    this.setShoes(spine, '#N/A');
    this.setHair(spine, '#N/A');
  }

  static setAttributes(spine: Spine, chicken, clothings = []) {
    this.setSkin(spine, chicken.baseBody);
    this.setStripes(spine, chicken.stripes || '#N/A');
    this.setBeakAccessory(spine, chicken.beakAccessory || '#N/A');
    this.setEyes(spine, chicken.eyesType);
    this.setBeak(spine, chicken.beakColor);
    this.setComb(spine, chicken.combColor);
    this.setWattle(spine, chicken.wattleColor);
    this.setLegs(spine, chicken.legs);
    this.unsetWearables(spine);

    for (const clothing of clothings) {
      if (clothing.type === 'Body') {
        this.setBody(spine, clothing.clothingId);
      } else if (clothing.type === 'Head') {
        this.setHair(spine, clothing.clothingId);
      } else if (clothing.type === 'Eyes') {
        this.setGlasses(spine, clothing.clothingId);
      } else if (clothing.type === 'Neck') {
        this.setNecklace(spine, clothing.clothingId);
      } else if (clothing.type === 'Feet') {
        this.setShoes(spine, clothing.clothingId);
      }
    }
  }

  static setSkin(spine: Spine, name) {
    if (name !== '' && name != null) {
      spine.skeleton.setSkinByName(name);
    }
  }


  static setAttribute(spine: Spine, slotName, attrPath, attrName, defaultValue) {
    if (attrName === '#N/A') {
      spine.skeleton.setAttachment(slotName, null);
      return;
    }

    if (attrName !== '' && attrName != null) {
      spine.skeleton.setAttachment(slotName, attrPath + attrName);
    }
  }

  static setComb(spine: Spine, name) {
    this.setAttribute(spine, 'comb', 'comb/', name, 'Red');
  }

  static setBeak(spine: Spine, name) {
    this.setAttribute(spine, 'beak', 'beak/', name, 'Gold');
  }

  static setEyes(spine: Spine, name) {
    this.setAttribute(spine, 'eyes2', 'eyes/', name, 'Determined');
  }

  static setWattle(spine: Spine, name) {
    this.setAttribute(spine, 'wattle', 'wattle/wattle', name, 'Red');
  }

  static setStripes(spine: Spine, name) {
    this.setAttribute(spine, 'stripes', 'Stripes/', name, 'Stripes_Empty');
  }

  static setBeakAccessory(spine: Spine, name) {
    this.setAttribute(spine, 'beackAccessory', 'beackAccessory/', name, '');
  }

  static setLegs(spine: Spine, name) {
    this.setAttribute(spine, 'foot2', 'legs/', name, 'legsHen');
    this.setAttribute(spine, 'foot', 'legs/', name, 'legsHen');
  }

  static setHair(spine: Spine, name) {
    this.setAttribute(spine, 'Hat_Attributes', `accessorries and effects/hat_attributes/${name}/`, name, '');
  }

  static setBody(spine: Spine, name) {
    this.setAttribute(spine, 'Costumes', `accessorries and effects/Costumes/${name}/`, name, '');
  }

  static setNecklace(spine: Spine, name) {
    this.setAttribute(spine, 'Necklaces and Scarfs', `accessorries and effects/necklaces and scarfs/${name}/`, name, '');
  }

  static setGlasses(spine: Spine, name) {
    this.setAttribute(spine, 'Glasses', `accessorries and effects/glasses/${name}/`, name, '');
  }

  static setShoes(spine: Spine, name) {
    this.setAttribute(spine, 'Costumes/Shoe2', `accessorries and effects/shoe/${name}/`, name, '');
    this.setAttribute(spine, 'Costumes/Shoe', `accessorries and effects/shoe/${name}/`, name, '');
  }
}