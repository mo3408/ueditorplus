/**
 * UEditorPlus 内置离线矢量地图引擎
 * 当高德 JS API 因网络不可达、Key 无效或域名白名单不匹配而无法加载时，
 * 自动降级为该引擎，保证地图弹窗与编辑内容中始终能看到可交互的地图。
 * 对外提供与 AMap 兼容的最小接口（Map / Marker / LngLat）。
 */
(function (global) {
    "use strict";

    var BASE_ZOOM = 11;
    var BASE_SCALE = 800; // zoom=11 时 1 度纬度约 800px

    var CITIES = [
        { name: "北京", center: [116.397428, 39.90923], zoom: 11, landmarks: [
            { name: "天安门广场", pos: [116.397428, 39.908723] },
            { name: "故宫博物院", pos: [116.397028, 39.916345] },
            { name: "颐和园", pos: [116.275338, 39.999938] },
            { name: "北京奥林匹克公园", pos: [116.390993, 40.002411] },
            { name: "国贸CBD", pos: [116.46152, 39.908723] },
            { name: "中关村", pos: [116.316833, 39.983903] }
        ] },
        { name: "上海", center: [121.473701, 31.230416], zoom: 11, landmarks: [
            { name: "外滩", pos: [121.490317, 31.24034] },
            { name: "东方明珠", pos: [121.499809, 31.239666] },
            { name: "人民广场", pos: [121.473701, 31.230416] },
            { name: "上海虹桥站", pos: [121.320241, 31.194086] },
            { name: "陆家嘴", pos: [121.505741, 31.238184] }
        ] },
        { name: "广州", center: [113.264434, 23.129162], zoom: 11, landmarks: [
            { name: "广州塔", pos: [113.32452, 23.106574] },
            { name: "天河广场", pos: [113.361652, 23.124942] },
            { name: "越秀公园", pos: [113.264121, 23.138239] },
            { name: "广州南站", pos: [113.269811, 22.988987] }
        ] },
        { name: "深圳", center: [114.057868, 22.543099], zoom: 11, landmarks: [
            { name: "深圳市民中心", pos: [114.057868, 22.543099] },
            { name: "平安金融中心", pos: [114.054542, 22.533743] },
            { name: "世界之窗", pos: [113.973727, 22.536022] },
            { name: "深圳北站", pos: [114.029198, 22.609783] }
        ] },
        { name: "杭州", center: [120.15507, 30.274085], zoom: 11, landmarks: [
            { name: "西湖", pos: [120.148742, 30.240984] },
            { name: "杭州东站", pos: [120.213412, 30.290663] },
            { name: "钱江新城", pos: [120.211519, 30.246915] }
        ] },
        { name: "成都", center: [104.066541, 30.572269], zoom: 11, landmarks: [
            { name: "天府广场", pos: [104.065735, 30.659462] },
            { name: "春熙路", pos: [104.081755, 30.657094] },
            { name: "成都东站", pos: [104.141421, 30.630534] }
        ] },
        { name: "南京", center: [118.796877, 32.060255], zoom: 11, landmarks: [
            { name: "中山陵", pos: [118.848164, 32.058688] },
            { name: "南京南站", pos: [118.797662, 31.969943] },
            { name: "夫子庙", pos: [118.789422, 32.020878] }
        ] },
        { name: "武汉", center: [114.305393, 30.593099], zoom: 11, landmarks: [
            { name: "黄鹤楼", pos: [114.304692, 30.544914] },
            { name: "武汉站", pos: [114.442493, 30.610764] },
            { name: "江汉路", pos: [114.284719, 30.584676] }
        ] },
        { name: "西安", center: [108.939845, 34.341568], zoom: 11, landmarks: [
            { name: "钟楼", pos: [108.947041, 34.259377] },
            { name: "大雁塔", pos: [108.964028, 34.218529] },
            { name: "西安北站", pos: [108.938602, 34.382865] }
        ] },
        { name: "重庆", center: [106.551557, 29.563011], zoom: 11, landmarks: [
            { name: "解放碑", pos: [106.583135, 29.557095] },
            { name: "洪崖洞", pos: [106.578854, 29.562005] },
            { name: "重庆北站", pos: [106.550786, 29.609404] }
        ] },
        { name: "苏州", center: [120.585315, 31.298886], zoom: 11, landmarks: [
            { name: "拙政园", pos: [120.629647, 31.324037] },
            { name: "苏州站", pos: [120.610293, 31.327673] },
            { name: "金鸡湖", pos: [120.677736, 31.315372] }
        ] },
        { name: "天津", center: [117.200983, 39.084158], zoom: 11, landmarks: [
            { name: "天津之眼", pos: [117.176193, 39.150452] },
            { name: "天津站", pos: [117.215291, 39.134198] }
        ] },
        { name: "长沙", center: [112.938814, 28.228209], zoom: 11, landmarks: [
            { name: "橘子洲", pos: [112.958627, 28.181126] },
            { name: "长沙南站", pos: [113.065034, 28.146545] }
        ] },
        { name: "郑州", center: [113.625368, 34.746599], zoom: 11, landmarks: [
            { name: "二七广场", pos: [113.627113, 34.748204] },
            { name: "郑州东站", pos: [113.718108, 34.766483] }
        ] },
        { name: "青岛", center: [120.382636, 36.067117], zoom: 11, landmarks: [
            { name: "栈桥", pos: [120.318732, 36.056755] },
            { name: "五四广场", pos: [120.387857, 36.067583] }
        ] },
        { name: "厦门", center: [118.089425, 24.479833], zoom: 11, landmarks: [
            { name: "鼓浪屿", pos: [118.067205, 24.447422] },
            { name: "厦门大学", pos: [118.095889, 24.436877] }
        ] },
        { name: "昆明", center: [102.832891, 24.880095], zoom: 11, landmarks: [
            { name: "滇池", pos: [102.708181, 24.876758] },
            { name: "昆明南站", pos: [102.859137, 24.752341] }
        ] },
        { name: "中国香港", center: [114.169361, 22.319303], zoom: 11, landmarks: [
            { name: "维多利亚港", pos: [114.169361, 22.294444] },
            { name: "香港国际机场", pos: [113.918499, 22.30899] }
        ] },
        { name: "中国澳门", center: [113.543873, 22.198954], zoom: 12, landmarks: [
            { name: "大三巴牌坊", pos: [113.540933, 22.19751] }
        ] },
        { name: "中国台湾·台北", center: [121.565418, 25.033976], zoom: 11, landmarks: [
            { name: "台北101", pos: [121.564528, 25.033964] }
        ] }
    ];

    function lngLat(lng, lat) {
        return {
            getLng: function () { return lng; },
            getLat: function () { return lat; },
            toString: function () { return lng + "," + lat; }
        };
    }

    function pad(n) {
        return n < 10 ? "0" + n : String(n);
    }

    function escapeXml(str) {
        return String(str || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&apos;");
    }

    function nearestCity(lng, lat) {
        var best = CITIES[0], bestDist = Infinity;
        for (var i = 0; i < CITIES.length; i++) {
            var c = CITIES[i].center;
            var d = Math.pow(c[0] - lng, 2) + Math.pow(c[1] - lat, 2);
            if (d < bestDist) {
                bestDist = d;
                best = CITIES[i];
            }
        }
        return best;
    }

    function scaleForZoom(zoom) {
        return BASE_SCALE * Math.pow(2, zoom - BASE_ZOOM);
    }

    // 生成离线地图 SVG 内容（弹窗与静态图共用）
    function buildSvg(opts) {
        var w = Math.max(opts.width || 640, 160);
        var h = Math.max(opts.height || 340, 120);
        var zoom = Math.max(3, Math.min(18, opts.zoom || 11));
        var center = opts.center || [116.397428, 39.90923];
        var marker = opts.marker || center;
        var scale = scaleForZoom(zoom);
        var cosLat = Math.cos(center[1] * Math.PI / 180) || 0.75;
        var showControls = !!opts.controls;

        function project(lng, lat) {
            return [
                w / 2 + (lng - center[0]) * cosLat * scale,
                h / 2 - (lat - center[1]) * scale
            ];
        }

        var parts = [];
        parts.push('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">');
        parts.push('<defs>');
        parts.push('<filter id="mpShadow" x="-60%" y="-60%" width="220%" height="220%"><feDropShadow dx="0" dy="1" stdDeviation="1.5" flood-color="#000000" flood-opacity="0.3"/></filter>');
        parts.push('</defs>');
        // 高德默认电子地图底色
        parts.push('<rect width="' + w + '" height="' + h + '" fill="#f5f6f7"/>');

        // 以网格为基准绘制稳定的街区、绿地与水系（高德标准配色）
        var step = 68;
        var ox = ((project(center[0], center[1])[0] % step) + step) % step;
        var oy = ((project(center[0], center[1])[1] % step) + step) % step;
        var cols = Math.ceil(w / step) + 2;
        var rows = Math.ceil(h / step) + 2;
        for (var r = -1; r < rows; r++) {
            for (var c = -1; c < cols; c++) {
                var hash = Math.abs((c * 73856093) ^ (r * 19349663)) % 100;
                var x = c * step + ox - step;
                var y = r * step + oy - step;
                if (hash < 14) {
                    parts.push('<rect x="' + (x + 5) + '" y="' + (y + 5) + '" width="' + (step - 12) + '" height="' + (step - 12) + '" rx="2" fill="#d7e9d0"/>');
                } else if (hash < 22) {
                    parts.push('<rect x="' + (x + 5) + '" y="' + (y + 5) + '" width="' + (step - 12) + '" height="' + (step - 12) + '" rx="2" fill="#c7e3f5"/>');
                } else if (hash < 60) {
                    parts.push('<rect x="' + (x + 6) + '" y="' + (y + 6) + '" width="' + (step - 14) + '" height="' + (step - 14) + '" rx="2" fill="#e8eaed"/>');
                    // 建筑楼块
                    var bx = x + 10, by = y + 10;
                    parts.push('<rect x="' + bx + '" y="' + by + '" width="18" height="14" fill="#dfe2e6"/>');
                    parts.push('<rect x="' + (bx + 22) + '" y="' + by + '" width="16" height="22" fill="#dcdfe4"/>');
                    parts.push('<rect x="' + bx + '" y="' + (by + 18) + '" width="18" height="18" fill="#e2e5e9"/>');
                }
            }
        }

        // 高德风格道路：浅灰描边 + 白色路面，主干道淡橙黄
        for (var gx = -1; gx < cols; gx++) {
            var vx = gx * step + ox - step;
            var main = gx % 3 === 0;
            parts.push('<line x1="' + vx + '" y1="0" x2="' + vx + '" y2="' + h + '" stroke="' + (main ? '#ecd5a4' : '#dcdfe4') + '" stroke-width="' + (main ? 10 : 6) + '"/>');
            parts.push('<line x1="' + vx + '" y1="0" x2="' + vx + '" y2="' + h + '" stroke="' + (main ? '#fdf0d0' : '#ffffff') + '" stroke-width="' + (main ? 7 : 4) + '"/>');
        }
        for (var gy = -1; gy < rows; gy++) {
            var hy = gy * step + oy - step;
            var mainY = gy % 3 === 0;
            parts.push('<line x1="0" y1="' + hy + '" x2="' + w + '" y2="' + hy + '" stroke="' + (mainY ? '#ecd5a4' : '#dcdfe4') + '" stroke-width="' + (mainY ? 10 : 6) + '"/>');
            parts.push('<line x1="0" y1="' + hy + '" x2="' + w + '" y2="' + hy + '" stroke="' + (mainY ? '#fdf0d0' : '#ffffff') + '" stroke-width="' + (mainY ? 7 : 4) + '"/>');
        }

        // 城市与地标注记
        var city = nearestCity(center[0], center[1]);
        var cp = project(city.center[0], city.center[1]);
        if (cp[0] > -40 && cp[0] < w + 40 && cp[1] > -20 && cp[1] < h + 20) {
            parts.push('<text x="' + cp[0] + '" y="' + cp[1] + '" text-anchor="middle" font-size="15" font-weight="600" fill="#555555" font-family="Microsoft YaHei, sans-serif">' + escapeXml(city.name) + '</text>');
        }
        for (var i = 0; i < city.landmarks.length; i++) {
            var lm = city.landmarks[i];
            var lp = project(lm.pos[0], lm.pos[1]);
            if (lp[0] < 0 || lp[0] > w || lp[1] < 0 || lp[1] > h) {
                continue;
            }
            parts.push('<circle cx="' + lp[0] + '" cy="' + lp[1] + '" r="2.5" fill="#5b8fc7" stroke="#ffffff" stroke-width="1"/>');
            parts.push('<text x="' + (lp[0] + 6) + '" y="' + (lp[1] + 4) + '" font-size="11" fill="#666666" font-family="Microsoft YaHei, sans-serif">' + escapeXml(lm.name) + '</text>');
        }

        // 高德默认红色标注点
        var mp = project(marker[0], marker[1]);
        parts.push('<g transform="translate(' + mp[0].toFixed(1) + ',' + mp[1].toFixed(1) + ')" filter="url(#mpShadow)">');
        parts.push('<path d="M0,0 C-8,-10 -10,-15 -10,-19 A10,10 0 1,1 10,-19 C10,-15 8,-10 0,0 Z" fill="#f43f3b" stroke="#ffffff" stroke-width="1.4"/>');
        parts.push('<circle cx="0" cy="-19" r="3.5" fill="#ffffff"/>');
        parts.push('</g>');

        // 比例尺
        var metersPerPx = 111320 / scale;
        var targetMeters = metersPerPx * 90;
        var nice = [50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000];
        var pick = nice[0];
        for (var k = 0; k < nice.length; k++) {
            if (nice[k] <= targetMeters) { pick = nice[k]; }
        }
        var barW = pick / metersPerPx;
        var barX = 12, barY = h - 16, barEnd = (barX + barW).toFixed(1);
        parts.push('<g font-family="Microsoft YaHei, sans-serif">');
        parts.push('<line x1="' + barX + '" y1="' + barY + '" x2="' + barEnd + '" y2="' + barY + '" stroke="#666666" stroke-width="2"/>');
        parts.push('<line x1="' + barX + '" y1="' + (barY - 3) + '" x2="' + barX + '" y2="' + (barY + 3) + '" stroke="#666666" stroke-width="1.5"/>');
        parts.push('<line x1="' + barEnd + '" y1="' + (barY - 3) + '" x2="' + barEnd + '" y2="' + (barY + 3) + '" stroke="#666666" stroke-width="1.5"/>');
        parts.push('<text x="' + barX + '" y="' + (barY - 6) + '" font-size="11" fill="#666666">' + (pick >= 1000 ? (pick / 1000) + " km" : pick + " m") + '</text>');
        parts.push('</g>');

        if (showControls) {
            parts.push('<g transform="translate(' + (w - 36) + ',12)" font-family="Microsoft YaHei, sans-serif">');
            parts.push('<rect x="0" y="0" width="28" height="56" rx="2" fill="#ffffff" stroke="#d9d9d9"/>');
            parts.push('<text x="14" y="20" text-anchor="middle" font-size="18" fill="#444444">+</text>');
            parts.push('<line x1="4" y1="28" x2="24" y2="28" stroke="#e5e5e5"/>');
            parts.push('<text x="14" y="48" text-anchor="middle" font-size="18" fill="#444444">−</text>');
            parts.push('</g>');
        }

        parts.push('</svg>');
        return parts.join("");
    }

    function toStaticDataUrl(opts) {
        return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(buildSvg(opts));
    }

    // 离线搜索：支持「经度,纬度」、城市名、地标名、城市+地标
    function search(keyword, cityHint) {
        var q = String(keyword || "").replace(/^\s+|\s+$/g, "");
        if (!q) { return null; }
        var coord = /^(-?\d{1,3}(?:\.\d+)?)\s*[,，\s]\s*(-?\d{1,2}(?:\.\d+)?)$/.exec(q);
        if (coord) {
            return { name: q, pos: [parseFloat(coord[1]), parseFloat(coord[2])], city: nearestCity(parseFloat(coord[1]), parseFloat(coord[2])).name };
        }
        var candidates = [];
        var i, j, c, lm;
        for (i = 0; i < CITIES.length; i++) {
            c = CITIES[i];
            if (c.name === q) {
                return { name: c.name, pos: c.center.slice(), city: c.name, zoom: c.zoom };
            }
            for (j = 0; j < c.landmarks.length; j++) {
                lm = c.landmarks[j];
                candidates.push({ name: lm.name, pos: lm.pos.slice(), city: c.name });
                if (c.name + lm.name === q || c.name + " " + lm.name === q) {
                    return { name: lm.name, pos: lm.pos.slice(), city: c.name };
                }
            }
        }
        for (i = 0; i < candidates.length; i++) {
            if (candidates[i].name === q && (!cityHint || candidates[i].city === cityHint)) {
                return candidates[i];
            }
        }
        for (i = 0; i < candidates.length; i++) {
            if (candidates[i].name.indexOf(q) >= 0 || q.indexOf(candidates[i].name) >= 0) {
                return candidates[i];
            }
        }
        for (i = 0; i < CITIES.length; i++) {
            if (CITIES[i].name.indexOf(q) >= 0 || q.indexOf(CITIES[i].name) >= 0) {
                return { name: CITIES[i].name, pos: CITIES[i].center.slice(), city: CITIES[i].name, zoom: CITIES[i].zoom };
            }
        }
        return null;
    }

    function render(container, opts) {
        opts = opts || {};
        var center = (opts.center || [116.397428, 39.90923]).slice();
        var marker = (opts.marker || center).slice();
        var zoom = parseInt(opts.zoom, 10) || 11;
        var listeners = { click: [], complete: [], moveend: [], zoomend: [] };
        var markerListeners = { dragend: [] };
        var host = document.createElement("div");
        host.style.cssText = "position:relative;width:100%;height:100%;overflow:hidden;user-select:none;touch-action:none;background:#f5f6f7;";
        container.innerHTML = "";
        container.appendChild(host);

        var svg = document.createElement("div");
        svg.style.cssText = "position:absolute;inset:0;pointer-events:none;";
        host.appendChild(svg);

        function emit(type) {
            var list = listeners[type] || [];
            for (var i = 0; i < list.length; i++) {
                list[i]({ lnglat: lngLat(marker[0], marker[1]) });
            }
        }

        function draw() {
            var w = host.clientWidth || 640;
            var h = host.clientHeight || 340;
            svg.innerHTML = buildSvg({ width: w, height: h, center: center, marker: marker, zoom: zoom, controls: false });
        }

        function setCenter(lnglat) {
            center = [lnglat.getLng ? lnglat.getLng() : lnglat[0], lnglat.getLat ? lnglat.getLat() : lnglat[1]];
            draw();
            emit("moveend");
        }

        function setZoom(z) {
            zoom = Math.max(3, Math.min(18, z));
            draw();
            emit("zoomend");
        }

        function getSize() {
            return { width: host.clientWidth, height: host.clientHeight };
        }

        var mapObj = {
            getCenter: function () { return lngLat(center[0], center[1]); },
            getZoom: function () { return zoom; },
            getSize: getSize,
            setCenter: setCenter,
            setZoom: setZoom,
            setZoomAndCenter: function (z, lnglat) {
                zoom = Math.max(3, Math.min(18, z));
                center = [lnglat.getLng ? lnglat.getLng() : lnglat[0], lnglat.getLat ? lnglat.getLat() : lnglat[1]];
                draw();
                emit("zoomend");
                emit("moveend");
            },
            on: function (type, fn) {
                if (listeners[type]) { listeners[type].push(fn); }
            },
            add: function () {},
            destroy: function () {
                if (host.parentNode) { host.parentNode.removeChild(host); }
            }
        };

        var markerObj = {
            getPosition: function () { return lngLat(marker[0], marker[1]); },
            setPosition: function (lnglat) {
                marker = [lnglat.getLng ? lnglat.getLng() : lnglat[0], lnglat.getLat ? lnglat.getLat() : lnglat[1]];
                draw();
            },
            on: function (type, fn) {
                if (markerListeners[type]) { markerListeners[type].push(fn); }
            }
        };

        function clientToLngLat(clientX, clientY) {
            var rect = host.getBoundingClientRect();
            var scale = scaleForZoom(zoom);
            var cosLat = Math.cos(center[1] * Math.PI / 180) || 0.75;
            var x = clientX - rect.left - rect.width / 2;
            var y = clientY - rect.top - rect.height / 2;
            return lngLat(center[0] + x / (cosLat * scale), center[1] - y / scale);
        }

        function isOnMarker(clientX, clientY) {
            var rect = host.getBoundingClientRect();
            var scale = scaleForZoom(zoom);
            var cosLat = Math.cos(center[1] * Math.PI / 180) || 0.75;
            var mx = rect.width / 2 + (marker[0] - center[0]) * cosLat * scale;
            var my = rect.height / 2 - (marker[1] - center[1]) * scale - 14;
            return Math.abs(clientX - rect.left - mx) < 18 && Math.abs(clientY - rect.top - my) < 24;
        }

        var dragMode = null, startX = 0, startY = 0, moved = false, startCenter = null;

        host.addEventListener("mousedown", function (e) {
            if (e.button !== 0) { return; }
            dragMode = isOnMarker(e.clientX, e.clientY) ? "marker" : "pan";
            startX = e.clientX;
            startY = e.clientY;
            moved = false;
            startCenter = center.slice();
            e.preventDefault();
        });

        window.addEventListener("mousemove", onMove);
        window.addEventListener("mouseup", onUp);

        function onMove(e) {
            if (!dragMode) { return; }
            var dx = e.clientX - startX;
            var dy = e.clientY - startY;
            if (Math.abs(dx) > 2 || Math.abs(dy) > 2) { moved = true; }
            var scale = scaleForZoom(zoom);
            var cosLat = Math.cos(center[1] * Math.PI / 180) || 0.75;
            if (dragMode === "marker") {
                marker = [startCenter[0] + dx / (cosLat * scale), startCenter[1] - dy / scale];
                draw();
            } else {
                center = [startCenter[0] - dx / (cosLat * scale), startCenter[1] + dy / scale];
                draw();
            }
        }

        function onUp(e) {
            if (!dragMode) { return; }
            var mode = dragMode;
            dragMode = null;
            if (!moved && mode === "pan") {
                var pos = clientToLngLat(e.clientX, e.clientY);
                marker = [pos.getLng(), pos.getLat()];
                draw();
                emit("click");
            } else if (mode === "pan") {
                emit("moveend");
            } else if (moved) {
                for (var i = 0; i < markerListeners.dragend.length; i++) {
                    markerListeners.dragend[i]({ lnglat: lngLat(marker[0], marker[1]) });
                }
            }
        }

        host.addEventListener("wheel", function (e) {
            e.preventDefault();
            setZoom(zoom + (e.deltaY < 0 ? 1 : -1));
        }, { passive: false });

        // 高德默认风格的缩放控件
        var zoomBox = document.createElement("div");
        zoomBox.style.cssText = "position:absolute;right:12px;top:12px;width:28px;background:#fff;border:1px solid #d9d9d9;border-radius:2px;overflow:hidden;font:18px/28px 'Microsoft YaHei',sans-serif;color:#444;text-align:center;";
        var zoomIn = document.createElement("div");
        zoomIn.textContent = "+";
        zoomIn.style.cursor = "pointer";
        zoomIn.onclick = function () { setZoom(zoom + 1); };
        var zoomOut = document.createElement("div");
        zoomOut.textContent = "−";
        zoomOut.style.cssText = "border-top:1px solid #e5e5e5;cursor:pointer;";
        zoomOut.onclick = function () { setZoom(zoom - 1); };
        zoomBox.appendChild(zoomIn);
        zoomBox.appendChild(zoomOut);
        host.appendChild(zoomBox);

        draw();
        emit("complete");

        return {
            map: mapObj,
            marker: markerObj,
            getCenter: function () { return center.slice(); },
            getMarker: function () { return marker.slice(); },
            getZoom: function () { return zoom; },
            getSize: getSize,
            setCenter: function (lng, lat, z) {
                center = [lng, lat];
                if (z) { zoom = z; }
                draw();
            },
            toDataUrl: function (w, h) {
                return toStaticDataUrl({
                    width: w || getSize().width || 640,
                    height: h || getSize().height || 340,
                    center: center,
                    marker: marker,
                    zoom: zoom
                });
            },
            destroy: function () {
                window.removeEventListener("mousemove", onMove);
                window.removeEventListener("mouseup", onUp);
                mapObj.destroy();
            },
            isOffline: true
        };
    }

    global.UEOfflineMap = {
        CITIES: CITIES,
        search: search,
        nearestCity: nearestCity,
        render: render,
        toStaticDataUrl: toStaticDataUrl,
        buildSvg: buildSvg
    };
})(window);
