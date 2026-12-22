import type { ControllerFamily, GamepadStatus } from './types';

function detectFamily(id: string): ControllerFamily {
  const lower = id.toLowerCase();
  if (lower.includes('xbox') || lower.includes('xinput') || lower.includes('045e')) return 'xbox';
  if (
    lower.includes('playstation') ||
    lower.includes('dualsense') ||
    lower.includes('dualshock') ||
    lower.includes('wireless controller') ||
    lower.includes('054c')
  ) {
    return 'playstation';
  }
  if (lower.includes('nintendo') || lower.includes('switch') || lower.includes('pro controller') || lower.includes('057e')) {
    return 'nintendo';
  }
  return 'generic';
}

function cleanName(id: string, family: ControllerFamily): string {
  if (family === 'xbox') return 'Manette Xbox';
  if (family === 'playstation') return 'Manette PlayStation';
  if (family === 'nintendo') return 'Manette Switch';
  const short = id.split('(')[0].trim();
  return short.length > 0 && short.length <= 28 ? short : 'Manette USB';
}

export interface ButtonLabels {
  jump: string;
  swing: string;
  shoot: string;
  melee: string;
  dash: string;
  pause: string;
  confirm: string;
  back: string;
}

export function getButtonLabels(family: ControllerFamily): ButtonLabels {
  if (family === 'playstation') {
    return {
      jump: '✕',
      swing: 'R1 / R2',
      shoot: '□',
      melee: '○',
      dash: 'L1 / L2',
      pause: 'Options',
      confirm: '✕',
      back: '○',
    };
  }
  if (family === 'nintendo') {
    return {
      jump: 'B',
      swing: 'R / ZR',
      shoot: 'Y',
      melee: 'A',
      dash: 'L / ZL',
      pause: '+',
      confirm: 'B',
      back: 'A',
    };
  }
  return {
    jump: 'A',
    swing: 'RB / RT',
    shoot: 'X',
    melee: 'B',
    dash: 'LB / LT',
    pause: 'Menu',
    confirm: 'A',
    back: 'B',
  };
}

export interface GamepadSample {
  status: GamepadStatus;
  moveX: number;
  moveY: number;
  jumpHeld: boolean;
  jumpPressed: boolean;
  swingHeld: boolean;
  swingPressed: boolean;
  shootHeld: boolean;
  shootPressed: boolean;
  meleePressed: boolean;
  dashPressed: boolean;
  pausePressed: boolean;
  confirmPressed: boolean;
  backPressed: boolean;
  lbPressed: boolean;
  rbPressed: boolean;
  navX: -1 | 0 | 1;
  navY: -1 | 0 | 1;
}

export class GamepadManager {
  private prevButtons: boolean[] = [];
  private prevNavX = 0;
  private prevNavY = 0;
  private nextRepeatX = 0;
  private nextRepeatY = 0;
  private activeIndex: number | null = null;
  private statusListeners = new Set<(status: GamepadStatus) => void>();
  private lastStatusJson = '';

  constructor() {
    window.addEventListener('gamepadconnected', this.handleConnect);
    window.addEventListener('gamepaddisconnected', this.handleDisconnect);
  }

  public destroy(): void {
    window.removeEventListener('gamepadconnected', this.handleConnect);
    window.removeEventListener('gamepaddisconnected', this.handleDisconnect);
    this.statusListeners.clear();
  }

  public onStatusChange(cb: (status: GamepadStatus) => void): () => void {
    this.statusListeners.add(cb);
    cb(this.getCurrentStatus());
    return () => this.statusListeners.delete(cb);
  }

  private handleConnect = (e: GamepadEvent): void => {
    this.activeIndex = e.gamepad.index;
    this.emitStatusIfChanged(this.getCurrentStatus());
  };

  private handleDisconnect = (e: GamepadEvent): void => {
    if (this.activeIndex === e.gamepad.index) {
      this.activeIndex = null;
      this.prevButtons = [];
    }
    this.emitStatusIfChanged(this.getCurrentStatus());
  };

  private getPad(): Gamepad | null {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    if (this.activeIndex !== null && pads[this.activeIndex]) {
      return pads[this.activeIndex];
    }
    for (let i = 0; i < pads.length; i++) {
      const p = pads[i];
      if (p && p.connected) {
        this.activeIndex = p.index;
        return p;
      }
    }
    return null;
  }

  public getCurrentStatus(): GamepadStatus {
    const pad = this.getPad();
    if (!pad) {
      return {
        connected: false,
        id: '',
        family: 'none',
        name: 'Aucune manette',
        pressedButtons: [],
        leftStick: { x: 0, y: 0 },
      };
    }
    const family = detectFamily(pad.id);
    const pressedButtons: number[] = [];
    for (let i = 0; i < pad.buttons.length; i++) {
      if (pad.buttons[i]?.pressed || (pad.buttons[i]?.value ?? 0) > 0.5) {
        pressedButtons.push(i);
      }
    }
    return {
      connected: true,
      id: pad.id,
      family,
      name: cleanName(pad.id, family),
      pressedButtons,
      leftStick: {
        x: Math.abs(pad.axes[0] ?? 0) > 0.12 ? pad.axes[0] : 0,
        y: Math.abs(pad.axes[1] ?? 0) > 0.12 ? pad.axes[1] : 0,
      },
    };
  }

  private emitStatusIfChanged(status: GamepadStatus): void {
    const key = `${status.connected}|${status.id}|${status.pressedButtons.join(',')}`;
    if (key !== this.lastStatusJson) {
      this.lastStatusJson = key;
      this.statusListeners.forEach((fn) => fn(status));
    }
  }

  public vibrate(durationMs: number, weak = 0.25, strong = 0.5): void {
    try {
      const pad = this.getPad() as (Gamepad & {
        vibrationActuator?: {
          playEffect?: (
            type: string,
            params: { duration: number; weakMagnitude: number; strongMagnitude: number }
          ) => Promise<void>;
        };
      }) | null;
      if (pad?.vibrationActuator?.playEffect) {
        void pad.vibrationActuator.playEffect('dual-rumble', {
          duration: durationMs,
          weakMagnitude: Math.min(1, Math.max(0, weak)),
          strongMagnitude: Math.min(1, Math.max(0, strong)),
        });
      }
    } catch {
      // Ignore if vibration not supported
    }
  }

  public sample(): GamepadSample {
    const pad = this.getPad();
    const status = this.getCurrentStatus();
    this.emitStatusIfChanged(status);

    if (!pad) {
      this.prevButtons = [];
      this.prevNavX = 0;
      this.prevNavY = 0;
      return {
        status,
        moveX: 0,
        moveY: 0,
        jumpHeld: false,
        jumpPressed: false,
        swingHeld: false,
        swingPressed: false,
        shootHeld: false,
        shootPressed: false,
        meleePressed: false,
        dashPressed: false,
        pausePressed: false,
        confirmPressed: false,
        backPressed: false,
        lbPressed: false,
        rbPressed: false,
        navX: 0,
        navY: 0,
      };
    }

    const isDown = (idx: number): boolean => {
      const btn = pad.buttons[idx];
      if (!btn) return false;
      return btn.pressed || btn.value > 0.42;
    };

    const cur = Array.from({ length: Math.max(18, pad.buttons.length) }, (_, i) => isDown(i));
    const justPressed = (idx: number): boolean => Boolean(cur[idx] && !this.prevButtons[idx]);

    // Deadzone filter
    const rawX = pad.axes[0] ?? 0;
    const rawY = pad.axes[1] ?? 0;
    const deadzone = 0.2;
    let stickX = Math.abs(rawX) > deadzone ? (Math.abs(rawX) - deadzone) / (1 - deadzone) * Math.sign(rawX) : 0;
    let stickY = Math.abs(rawY) > deadzone ? (Math.abs(rawY) - deadzone) / (1 - deadzone) * Math.sign(rawY) : 0;

    // D-pad support (12 Up, 13 Down, 14 Left, 15 Right)
    if (cur[14]) stickX = -1;
    if (cur[15]) stickX = 1;
    if (cur[12]) stickY = -1;
    if (cur[13]) stickY = 1;

    const now = performance.now();
    const navDirX: -1 | 0 | 1 = stickX < -0.55 ? -1 : stickX > 0.55 ? 1 : 0;
    const navDirY: -1 | 0 | 1 = stickY < -0.55 ? -1 : stickY > 0.55 ? 1 : 0;

    let navX: -1 | 0 | 1 = 0;
    if (navDirX !== 0) {
      if (this.prevNavX !== navDirX) {
        navX = navDirX;
        this.nextRepeatX = now + 340;
      } else if (now >= this.nextRepeatX) {
        navX = navDirX;
        this.nextRepeatX = now + 140;
      }
    }

    let navY: -1 | 0 | 1 = 0;
    if (navDirY !== 0) {
      if (this.prevNavY !== navDirY) {
        navY = navDirY;
        this.nextRepeatY = now + 340;
      } else if (now >= this.nextRepeatY) {
        navY = navDirY;
        this.nextRepeatY = now + 140;
      }
    }

    // Standard Gamepad layout:
    // 0: A/Cross (Jump / Confirm)
    // 1: B/Circle (Melee / Back)
    // 2: X/Square (Web Shot)
    // 3: Y/Triangle (Swing alternate)
    // 4: LB/L1, 6: LT/L2 (Dash / Dodge)
    // 5: RB/R1, 7: RT/R2 (Web Swing)
    // 9: Start/Options (Pause)
    const result: GamepadSample = {
      status,
      moveX: Math.max(-1, Math.min(1, stickX)),
      moveY: Math.max(-1, Math.min(1, stickY)),
      jumpHeld: cur[0] || cur[12],
      jumpPressed: justPressed(0),
      swingHeld: cur[5] || cur[7] || cur[3],
      swingPressed: justPressed(5) || justPressed(7) || justPressed(3),
      shootHeld: cur[2],
      shootPressed: justPressed(2),
      meleePressed: justPressed(1),
      dashPressed: justPressed(4) || justPressed(6),
      pausePressed: justPressed(9),
      confirmPressed: justPressed(0) || justPressed(9),
      backPressed: justPressed(1),
      lbPressed: justPressed(4),
      rbPressed: justPressed(5),
      navX,
      navY,
    };

    this.prevButtons = cur;
    this.prevNavX = navDirX;
    this.prevNavY = navDirY;
    return result;
  }
}

export const gamepadManager = new GamepadManager();
