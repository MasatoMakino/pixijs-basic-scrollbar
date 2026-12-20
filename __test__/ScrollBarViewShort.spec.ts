import { Ticker } from "pixi.js";
import { beforeEach, describe, expect, test } from "vitest";
import { DummyPointerEvent } from "./DummyPointerEvent.js";
import { ScrollBarViewGenerator } from "./ScrollBarViewGenerator.js";
import { SliderViewTester } from "./SliderViewTester.js";

describe("ScrollBarView with content shorter than the mask", () => {
  const W = 100;
  const H = 100;
  const SCROLL_BAR_W = 16;
  const CONTENTS_SCALE: number = 0.8;

  const { sliderOption, scrollBarContents, scrollbar, spyLog } =
    ScrollBarViewGenerator.generateScrollBarSet(
      W,
      H,
      SCROLL_BAR_W,
      CONTENTS_SCALE,
      "TestScrollBar_ScrollBarView with autoHide",
    );

  beforeEach(() => {
    DummyPointerEvent.emit(scrollbar.contents.target, "pointerup");

    scrollbar.inertialManager.stopInertial();
    scrollbar.inertialManager.start();

    scrollbar.changeRate(0.0);
    DummyPointerEvent.emit(sliderOption.base, "pointerup");
    DummyPointerEvent.emit(sliderOption.button, "pointerup");
    updateTicker(-1);
    spyLog.mockReset();
  });

  /**
   * スクロールバーのyスケールは、baseに対して100%になる
   */
  test("init", () => {
    expect(scrollbar).toBeTruthy();
    expect(sliderOption.isHorizontal).toBe(false);
    expect(scrollBarContents.target.y).toBe(0);
    expect(sliderOption.button.scale.y).toBe(H / SCROLL_BAR_W);
    expect(scrollbar.contents.mask).toBe(scrollBarContents.mask);
    expect(scrollbar.autoHide).toBe(false);
  });

  /**
   * コンテンツはマスクエリア内に収まっているので、スライダーバーベースのどこをタップしてもrateは0.0になる
   */
  test("tap base", () => {
    const base = sliderOption.base;
    const barH = H / CONTENTS_SCALE;
    const isHorizontal = scrollbar.isHorizontal;

    SliderViewTester.controlButton(isHorizontal, base, 0.0, "pointertap");
    expect(scrollbar.rate).toBe(0.0);
    SliderViewTester.controlButton(isHorizontal, base, barH / 2, "pointertap");
    expect(scrollbar.rate).toBe(0.0);
    SliderViewTester.controlButton(isHorizontal, base, H / 2, "pointertap");
    expect(scrollbar.rate).toBe(0.0);
    SliderViewTester.controlButton(
      isHorizontal,
      base,
      H - barH / 2,
      "pointertap",
    );
    expect(scrollbar.rate).toBe(0.0);
    SliderViewTester.controlButton(isHorizontal, base, H, "pointertap");
    expect(scrollbar.rate).toBe(0.0);
  });

  /**
   * バーをドラッグしてもコンテンツは動かない
   */
  test("drag bar", () => {
    const button = sliderOption.button;
    const barH = H / CONTENTS_SCALE;
    const isHorizontal = scrollbar.isHorizontal;

    SliderViewTester.controlButton(isHorizontal, button, 0.0, "pointerdown");
    expect(scrollbar.rate).toBe(0.0);
    SliderViewTester.controlButton(isHorizontal, button, 0.0, "pointermove");
    expect(scrollbar.rate).toBe(0.0);
    SliderViewTester.controlButton(
      isHorizontal,
      button,
      (H - barH) / 4,
      "pointermove",
    );
    expect(scrollbar.rate).toBe(0.0);
    SliderViewTester.controlButton(
      isHorizontal,
      button,
      (H - barH) / 2,
      "pointermove",
    );
    expect(scrollbar.rate).toBe(0.0);
    SliderViewTester.controlButton(
      isHorizontal,
      button,
      H - barH,
      "pointermove",
    );
    expect(scrollbar.rate).toBe(0.0);
    SliderViewTester.controlButton(isHorizontal, button, H, "pointermove");
    expect(scrollbar.rate).toBe(0.0);
    SliderViewTester.controlButton(isHorizontal, button, H, "pointerup");
    expect(scrollbar.rate).toBe(0.0);
  });

  describe("InertialScrollManager", () => {
    test("after a drag, the scroll speed falls to 0 so that the contents stop", () => {
      const controlButton = SliderViewTester.controlButton;
      const target = scrollBarContents.target;
      const isHorizontal = scrollbar.isHorizontal;
      const maxPos = 100;
      const inertial = scrollbar.inertialManager;

      controlButton(isHorizontal, target, 0, "pointerdown");
      expect(scrollbar.rate).toBe(0);
      expect(scrollbar.contents.target.y).toBe(0);

      controlButton(isHorizontal, target, maxPos, "pointermove");
      expect(scrollbar.contents.target.y).toBe(maxPos);

      controlButton(isHorizontal, target, maxPos, "pointerup");

      let speed = Math.abs(inertial.speed);
      expect(speed).toBeGreaterThan(0);
      for (let frame = 1; inertial.speed !== 0 && frame <= 100; frame++) {
        updateTicker(16 * frame);
        const nextSpeed = Math.abs(inertial.speed);
        expect(nextSpeed).toBeLessThan(speed);
        speed = nextSpeed;
      }
      expect(inertial.speed).toBe(0);
    });
  });
});

const updateTicker = (t: number) => {
  Ticker.shared.update(t);
};
