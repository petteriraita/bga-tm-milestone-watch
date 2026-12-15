# Terraforming Mars Milestone Watch (v1.8.4)

Separate Brave/Chromium extension for Terraforming Mars games and tutorials on
Board Game Arena, plus recorded replays in the local Fast Replay Viewer. It does
not modify the BGA Replay Viewer Settings extension.

## Chrome quick start

1. Download the repository ZIP from GitHub and extract it, or clone it with
   `git clone https://github.com/petteriraita/bga-tm-milestone-watch.git`.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the extracted or cloned folder containing
   `manifest.json`.
4. Refresh the Terraforming Mars game or tutorial on Board Game Arena.

The local replay viewer is optional. To use it, run the Fast Replay Viewer and
open `http://127.0.0.1:18765/`; load this same extension folder in Chrome.

- Milestones show your progress / each opponent's progress / target, with player colors.
- Awards are always visible and show each player's actual award counter in their player color; projected VP appears in the tooltip.
- Award counters use live BGA trackers when all components of the award rule are available. More complex rules use BGA's progress summary, which can lag until BGA updates it. Hover over a number to see its source.
- City, greenery and owned-land trackers update board-related milestones and awards during final greenery placement when BGA updates those trackers. Complex board rules still depend on BGA's progress summary.
- Milestones turn orange when an opponent is one away and red when they qualify; unavailable milestones are dimmed.
- Claimed milestones and funded awards display labels and the owner's name when BGA exposes their marker.
- Identifies the current player from BGA's player ID rather than a fixed name.
- On the local viewer, follows the map strip's recorded milestone and award
  values and owners, and shows current native values during local play. Unknown
  values stay unknown; seeking and spectating update the panel.
- Forces BGA's actual two-column log layout even when its selector incorrectly
  says second column while the logs remain below the player panels.
- Can be enabled or disabled from the extension-icon popup.
- The panel can be dragged, resized, collapsed, and closed.
- Panel position, size, and collapsed state persist separately on each site.
- The popup has a one-click extension reload button for future code changes;
  refresh the affected tab afterward.
- The popup also has a one-click button to refresh the active BGA or local viewer tab.

## Install in Brave

1. Download and unzip the extension folder, then open `brave://extensions` (or `chrome://extensions` in Chrome).
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select the extracted folder containing `manifest.json`.
5. Reload the BGA Terraforming Mars page.
