import { useLayoutEffect, useRef } from "react";
import { useAtomValue, useSetAtom } from "jotai";
import Header from "./Layout/Header";
import Footer from "./Layout/Footer";
import SideBar from "./Layout/SideBar";
import Contents from "./Layout/Contents";
import { sbRatioAtom, sbCollapsedAtom, setSbRatioAtom, } from "./Store/layoutAtoms.ts";
import { themeAtom } from "./Store/SettingAtoms";

export default function App() {
  const theme = useAtomValue(themeAtom);
  const sbRatio = useAtomValue(sbRatioAtom);
  const sbCollapsed = useAtomValue(sbCollapsedAtom);
  const setSbRatio = useSetAtom(setSbRatioAtom);
  const mainRef = useRef<HTMLElement | null>(null);
  const resizeRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // リサイズ開始
  const onPointerDown = (
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    if (sbCollapsed) return;

    e.preventDefault();
    resizeRef.current?.setPointerCapture(e.pointerId);
  };

  // リサイズ中
  const onPointerMove = (
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    if (sbCollapsed) return;
    const handle = resizeRef.current;
    if (!handle?.hasPointerCapture(e.pointerId)) return;
    const main = mainRef.current;
    if (!main) return;
    const rect = main.getBoundingClientRect();
    setSbRatio(e.clientX, rect.left, rect.width);
  };

  // リサイズ終了
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const handle = resizeRef.current;

    if (handle?.hasPointerCapture(e.pointerId)) {
      handle.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <div className="app-layout">
      <Header />
      <main
        className={`main-view ${sbCollapsed ? "sidebar-collapsed" : ""
          }`}
        ref={mainRef}
        style={{
          "--sidebar-width": `${sbRatio}%`,
        } as React.CSSProperties}
      >
        <SideBar />
        {!sbCollapsed && (
          <div
            className="resize-handle"
            ref={resizeRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          />
        )}

        <Contents />
      </main>
      <Footer />
    </div>
  );
}
