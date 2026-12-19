/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-5d155c7a'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-maskable-512x512.png",
    "revision": "369d9fe8ae3a06b93451e13b9dc221be"
  }, {
    "url": "pwa-512x512.png",
    "revision": "691a1d3532c4456e30c2f93b645051a0"
  }, {
    "url": "pwa-192x192.png",
    "revision": "bc88988f1e7500099b633bd8b845e7c2"
  }, {
    "url": "index.html",
    "revision": "573ac695f0bbb1bb334c086ce5190d24"
  }, {
    "url": "icon.svg",
    "revision": "476c49cc34e5d6d3f21f6d75b9dc8faa"
  }, {
    "url": "favicon.ico",
    "revision": "21cf1f117a5b056360fccecdee8f5b79"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "0f696a976857a0f20e83e6819cb506fa"
  }, {
    "url": "src/assets/images/wellness_nutrition_hydration_1796744841844.jpg",
    "revision": "c53c89a378ee03d124145fa998b53555"
  }, {
    "url": "src/assets/images/weekly_horizon_overview_1796744844380.jpg",
    "revision": "da6afb569fa1369daf07c286e8c9f1e4"
  }, {
    "url": "src/assets/images/trail_jogger_wearable_1796474223227.jpg",
    "revision": "ee941ca7cf6d54e56124a39675a26e90"
  }, {
    "url": "src/assets/images/terra_daily_td_logo_1796817005294.jpg",
    "revision": "7af56a69dc19fe59ddf003ebf0fac149"
  }, {
    "url": "src/assets/images/planner_morning_goals_1796744842407.jpg",
    "revision": "258e022512411745f85df58d0fcfc470"
  }, {
    "url": "src/assets/images/friends_active_duo_1796744843976.jpg",
    "revision": "5e3b606dca410a08945d0001ea1b6c9a"
  }, {
    "url": "src/assets/images/evening_athlete_telemetry_1796474221254.jpg",
    "revision": "c49b03441de8d834d376dc77dff57859"
  }, {
    "url": "src/assets/images/cloud_device_sync_1796744843691.jpg",
    "revision": "eccba99f6569f6cba37008347801380c"
  }, {
    "url": "src/assets/images/athlete_runner_tracker_1796474220418.jpg",
    "revision": "3eb6722434428cbc70cad4eefa8463a5"
  }, {
    "url": "src/assets/images/apps_screen_balance_1796744841845.jpg",
    "revision": "8ba61117333c4cf33873ba17e1be2a5a"
  }, {
    "url": "assets/workbox-window.prod.es5-Bd17z0YL.js",
    "revision": null
  }, {
    "url": "assets/web-z1UwsqIM.js",
    "revision": null
  }, {
    "url": "assets/web-srJ2chsc.js",
    "revision": null
  }, {
    "url": "assets/web-CcNhKcSs.js",
    "revision": null
  }, {
    "url": "assets/web-CAXsTAhB.js",
    "revision": null
  }, {
    "url": "assets/web-BgnIE3i9.js",
    "revision": null
  }, {
    "url": "assets/index-CrJbYvoU.js",
    "revision": null
  }, {
    "url": "assets/index-CbDcVdUa.css",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "0f696a976857a0f20e83e6819cb506fa"
  }, {
    "url": "favicon.ico",
    "revision": "21cf1f117a5b056360fccecdee8f5b79"
  }, {
    "url": "icon.svg",
    "revision": "476c49cc34e5d6d3f21f6d75b9dc8faa"
  }, {
    "url": "pwa-192x192.png",
    "revision": "bc88988f1e7500099b633bd8b845e7c2"
  }, {
    "url": "pwa-512x512.png",
    "revision": "691a1d3532c4456e30c2f93b645051a0"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "369d9fe8ae3a06b93451e13b9dc221be"
  }, {
    "url": "manifest.webmanifest",
    "revision": "91d0fb65dcf1858b19d0f3dbe6314a68"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html"), {
    denylist: [/^\/api\//, /^\/__\//, /^\/maplibre-gl-worker\.mjs$/]
  }));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/api\.open-meteo\.com\/.*/i, new workbox.NetworkFirst({
    "cacheName": "weather-forecast-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 12,
      maxAgeSeconds: 21600
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
