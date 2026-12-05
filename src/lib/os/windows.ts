/*
 * SefOS window manager state. A plain reducer so behaviour is easy to follow:
 * open / focus / close / minimize / restore / maximize / move / resize.
 */

export type AppId =
  | "finder"
  | "photos"
  | "terminal"
  | "safari"
  | "settings"
  | "resume"
  | "about"
  | "preview"
  | "video";

export type WinProps = {
  path?: string; // finder folder or preview/photo file path
  url?: string; // video url
  title?: string;
  photoIndex?: number;
  album?: string;
};

export type Win = {
  id: string;
  app: AppId;
  title: string;
  props: WinProps;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
};

export type WmState = { windows: Win[]; top: number; seq: number };

export type WmAction =
  | {
      type: "open";
      app: AppId;
      title: string;
      props: WinProps;
      size: { w: number; h: number };
      singleton: boolean;
      viewport: { w: number; h: number };
    }
  | { type: "focus"; id: string }
  | { type: "close"; id: string }
  | { type: "minimize"; id: string }
  | { type: "restore"; id: string }
  | { type: "toggleMax"; id: string }
  | { type: "move"; id: string; x: number; y: number }
  | { type: "resize"; id: string; w: number; h: number }
  | { type: "update"; id: string; title?: string; props?: WinProps }
  | { type: "closeAll" };

export const MENU_H = 30;
export const DOCK_SPACE = 92;

export const initialWm: WmState = { windows: [], top: 10, seq: 0 };

export function wmReducer(state: WmState, action: WmAction): WmState {
  switch (action.type) {
    case "open": {
      const existing = action.singleton ? state.windows.find((w) => w.app === action.app) : undefined;
      const top = state.top + 1;
      if (existing) {
        return {
          ...state,
          top,
          windows: state.windows.map((w) =>
            w.id === existing.id
              ? { ...w, title: action.title, props: { ...w.props, ...action.props }, minimized: false, z: top }
              : w,
          ),
        };
      }
      const { viewport } = action;
      const w = Math.min(action.size.w, viewport.w - 24);
      const h = Math.min(action.size.h, viewport.h - MENU_H - DOCK_SPACE - 16);
      const cascade = (state.seq % 6) * 28;
      const x = Math.max(12, Math.round((viewport.w - w) / 2 - 120 + cascade));
      const y = Math.max(MENU_H + 12, Math.round((viewport.h - h) / 2 - 40 + cascade));
      const win: Win = {
        id: `${action.app}-${state.seq + 1}`,
        app: action.app,
        title: action.title,
        props: action.props,
        x,
        y,
        w,
        h,
        z: top,
        minimized: false,
        maximized: false,
      };
      return { windows: [...state.windows, win], top, seq: state.seq + 1 };
    }
    case "focus": {
      const target = state.windows.find((w) => w.id === action.id);
      if (!target || target.z === state.top) return state;
      const top = state.top + 1;
      return { ...state, top, windows: state.windows.map((w) => (w.id === action.id ? { ...w, z: top } : w)) };
    }
    case "close":
      return { ...state, windows: state.windows.filter((w) => w.id !== action.id) };
    case "closeAll":
      return { ...state, windows: [] };
    case "minimize":
      return { ...state, windows: state.windows.map((w) => (w.id === action.id ? { ...w, minimized: true } : w)) };
    case "restore": {
      const top = state.top + 1;
      return {
        ...state,
        top,
        windows: state.windows.map((w) => (w.id === action.id ? { ...w, minimized: false, z: top } : w)),
      };
    }
    case "toggleMax":
      return {
        ...state,
        windows: state.windows.map((w) => (w.id === action.id ? { ...w, maximized: !w.maximized } : w)),
      };
    case "move":
      return { ...state, windows: state.windows.map((w) => (w.id === action.id ? { ...w, x: action.x, y: action.y } : w)) };
    case "resize":
      return { ...state, windows: state.windows.map((w) => (w.id === action.id ? { ...w, w: action.w, h: action.h } : w)) };
    case "update":
      return {
        ...state,
        windows: state.windows.map((w) =>
          w.id === action.id
            ? { ...w, title: action.title ?? w.title, props: action.props ? { ...w.props, ...action.props } : w.props }
            : w,
        ),
      };
    default:
      return state;
  }
}

/** The focused window is the visible one with the highest z. */
export function focusedWindow(state: WmState) {
  return state.windows
    .filter((w) => !w.minimized)
    .reduce<Win | null>((best, w) => (!best || w.z > best.z ? w : best), null);
}
