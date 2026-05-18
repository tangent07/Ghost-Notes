// Ghost Notes — Tauri application entry.
//
// Solves the invisible-overlay click-through problem:
//
//   * The window is fullscreen + transparent + always-on-top.
//   * By default it IGNORES cursor events, so the entire desktop
//     underneath stays fully usable (clicks pass straight through).
//   * A background thread polls the OS cursor position (independent of
//     the window, since an ignoring window can't see its own mouse
//     events) and checks it against the note rectangles the frontend
//     registers via `set_hot_regions`.
//   * When the cursor is over a note rect -> click-through OFF (the
//     note becomes interactive). When it leaves -> click-through ON.
//
// This is the standard pattern for desktop-overlay apps in Tauri v2.

use std::sync::Mutex;
use std::time::Duration;

use device_query::{DeviceQuery, DeviceState};
use serde::Deserialize;
use tauri::{Manager, State};

/// A rectangle (logical pixels) that should capture the cursor.
#[derive(Debug, Clone, Deserialize)]
pub struct HotRegion {
    pub x: f64,
    pub y: f64,
    pub w: f64,
    pub h: f64,
}

#[derive(Default)]
pub struct Regions(pub Mutex<Vec<HotRegion>>);

/// Frontend calls this whenever note positions/states change. It passes
/// the set of rectangles that should currently be interactive (any note
/// that is NOT idle, plus a small wake-margin around idle notes so the
/// user can right-click to reveal them).
#[tauri::command]
fn set_hot_regions(regions: Vec<HotRegion>, state: State<Regions>) {
    if let Ok(mut g) = state.0.lock() {
        *g = regions;
    }
}

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_sql::Builder::default().build())
        .manage(Regions::default())
        .invoke_handler(tauri::generate_handler![set_hot_regions])
        .setup(|app| {
            let window = app
                .get_webview_window("overlay")
                .expect("overlay window missing");

            // Start click-through ON so the desktop is immediately usable.
            let _ = window.set_ignore_cursor_events(true);

            let win = window.clone();
            let handle = app.handle().clone();
            std::thread::spawn(move || {
                let device = DeviceState::new();
                let mut currently_ignoring = true;
                let scale = win.scale_factor().unwrap_or(1.0);

                loop {
                    let mouse = device.get_mouse();
                    let mx = mouse.coords.0 as f64 / scale;
                    let my = mouse.coords.1 as f64 / scale;

                    let regions = handle.state::<Regions>();
                    let over = regions
                        .0
                        .lock()
                        .map(|rs| {
                            rs.iter().any(|r| {
                                mx >= r.x
                                    && mx <= r.x + r.w
                                    && my >= r.y
                                    && my <= r.y + r.h
                            })
                        })
                        .unwrap_or(false);

                    if over && currently_ignoring {
                        let _ = win.set_ignore_cursor_events(false);
                        currently_ignoring = false;
                    } else if !over && !currently_ignoring {
                        let _ = win.set_ignore_cursor_events(true);
                        currently_ignoring = true;
                    }

                    std::thread::sleep(Duration::from_millis(16)); // ~60 Hz
                }
            });

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running Ghost Notes");
}
