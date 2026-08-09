import React, { useRef, useMemo, useEffect } from 'react';
import { StyleSheet, View, Platform } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, UrlTile } from 'react-native-maps';
import { WebView } from 'react-native-webview';

interface MapProps {
  latitude: number;
  longitude: number;
  locationAllowed?: boolean;
  apiKey?: string;
  cars?: Array<{ id: string; latitude: number; longitude: number; heading: number }>;
  onPickupLocationChange?: (coords: { latitude: number; longitude: number }) => void;
}

// Google Maps / Uber-style Voyager High-DPI Vector Tile Engine
const MODERN_MAP_TILE_URL = 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

// Uber Silver Custom Map Theme JSON for Google Maps
const UBER_SILVER_MAP_STYLE = [
  { elementType: "geometry", stylers: [{ color: "#f5f5f5" }] },
  { elementType: "labels.icon", stylers: [{ visibility: "off" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#616161" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#f5f5f5" }] },
  { featureType: "administrative.land_parcel", elementType: "labels.text.fill", stylers: [{ color: "#bdbdbd" }] },
  { featureType: "poi", elementType: "geometry", stylers: [{ color: "#eeeeee" }] },
  { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#757575" }] },
  { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#d9f99d" }] },
  { featureType: "poi.park", elementType: "labels.text.fill", stylers: [{ color: "#4d7c0f" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#ffffff" }] },
  { featureType: "road.arterial", elementType: "labels.text.fill", stylers: [{ color: "#757575" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#cbd5e1" }] },
  { featureType: "road.highway", elementType: "labels.text.fill", stylers: [{ color: "#475569" }] },
  { featureType: "road.local", elementType: "labels.text.fill", stylers: [{ color: "#9e9e9e" }] },
  { featureType: "transit.line", elementType: "geometry", stylers: [{ color: "#e2e8f0" }] },
  { featureType: "transit.station", elementType: "geometry", stylers: [{ color: "#eeeeee" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#cbd5e1" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#64748b" }] }
];

const POIS = [
  { id: 'p1', name: 'The Cake Loom', icon: '🍰', color: '#f97316', lat: 28.5705, lng: 77.3802 },
  { id: 'p2', name: 'Baskin Robbins', icon: '🍦', color: '#f97316', lat: 28.5695, lng: 77.3785 },
  { id: 'p3', name: 'Mithai Mahal', icon: '🍬', color: '#f97316', lat: 28.5688, lng: 77.3778 },
  { id: 'p4', name: 'Nirala Estate Market', icon: '🛒', color: '#eab308', lat: 28.5698, lng: 77.3812 },
  { id: 'p5', name: 'Club House', icon: '🏬', color: '#16a34a', lat: 28.5732, lng: 77.3828 },
  { id: 'p6', name: 'Singhs Bakery', icon: '🥖', color: '#f97316', lat: 28.5722, lng: 77.3842 },
];

export default function InteractiveMap({
  latitude,
  longitude,
  apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
  cars = [
    { id: 'c1', latitude: 28.5720, longitude: 77.3820, heading: 45 },
    { id: 'c2', latitude: 28.5680, longitude: 77.3780, heading: 120 },
    { id: 'c3', latitude: 28.5750, longitude: 77.3850, heading: 210 },
    { id: 'c4', latitude: 28.5660, longitude: 77.3810, heading: 330 },
  ],
  onPickupLocationChange,
}: MapProps) {
  const webViewRef = useRef<WebView>(null);
  const initialCoordsRef = useRef({ latitude, longitude });
  const lastEmittedCoordsRef = useRef<{ latitude: number; longitude: number } | null>(null);

  // Memoize Leaflet Google-Style Map HTML so WebView NEVER reloads on state updates
  const mapHTML = useMemo(() => {
    const initLat = initialCoordsRef.current.latitude;
    const initLng = initialCoordsRef.current.longitude;

    if (apiKey) {
      // Official Google Maps JS Engine with Uber Silver Theme
      return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
          <script src="https://maps.googleapis.com/maps/api/js?key=${apiKey}"></script>
          <style>
            html, body, #map { width: 100%; height: 100%; margin: 0; padding: 0; background: #f4f3f0; }
            .gm-style-cc, .gmnoprint, a[href^="https://maps.google.com/maps"] { display: none !important; }
            
            .user-dot { width: 14px; height: 14px; border-radius: 50%; background: #2563eb; border: 3px solid #ffffff; box-shadow: 0 2px 6px rgba(0,0,0,0.3); }
            .pickup-pin { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; width: 32px; height: 48px; }
            .pin-head { width: 22px; height: 22px; border-radius: 50%; background: #000; display: flex; align-items: center; justify-content: center; box-shadow: 0 3px 6px rgba(0,0,0,0.3); }
            .pin-inner { width: 10px; height: 10px; border-radius: 50%; background: #22c55e; }
            .pin-stem { width: 3px; height: 18px; background: #000; }
            .pin-dot { width: 7px; height: 7px; border-radius: 50%; background: #000; margin-top: -1px; }
          </style>
        </head>
        <body>
          <div id="map"></div>
          <script>
            var map, pickupMarker, userMarker;
            var styles = ${JSON.stringify(UBER_SILVER_MAP_STYLE)};
            
            function initMap() {
              var center = { lat: ${initLat}, lng: ${initLng} };
              map = new google.maps.Map(document.getElementById('map'), {
                center: center,
                zoom: 16,
                disableDefaultUI: true,
                styles: styles
              });

              pickupMarker = new google.maps.Marker({
                position: center,
                map: map,
                icon: {
                  url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent('<svg width="32" height="48" viewBox="0 0 32 48" xmlns="http://www.w3.org/2000/svg"><circle cx="16" cy="14" r="11" fill="#000"/><circle cx="16" cy="14" r="5" fill="#22c55e"/><rect x="14.5" y="24" width="3" height="18" fill="#000"/><circle cx="16" cy="44" r="3.5" fill="#000"/></svg>'),
                  anchor: new google.maps.Point(16, 48)
                }
              });

              map.addListener('dragend', function() {
                var c = map.getCenter();
                pickupMarker.setPosition(c);
                postLocation(c.lat(), c.lng());
              });

              map.addListener('zoom_changed', function() {
                var c = map.getCenter();
                pickupMarker.setPosition(c);
                postLocation(c.lat(), c.lng());
              });
            }

            function postLocation(lat, lng) {
              var msg = JSON.stringify({ type: 'PICKUP_LOCATION_CHANGE', latitude: lat, longitude: lng });
              if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
                window.ReactNativeWebView.postMessage(msg);
              } else if (window.parent && window.parent.postMessage) {
                window.parent.postMessage(msg, '*');
              }
            }

            window.onload = initMap;

            function handleRNMessage(event) {
              try {
                var rawData = event.data;
                var data = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
                if (data && data.type === 'RECENTER' && map) {
                  var c = new google.maps.LatLng(data.latitude, data.longitude);
                  map.panTo(c);
                  if (pickupMarker) pickupMarker.setPosition(c);
                }
              } catch(e) {}
            }
            document.addEventListener('message', handleRNMessage);
            window.addEventListener('message', handleRNMessage);
          </script>
        </body>
      </html>
      `;
    }

    // High-Resolution Modern Google-Style Tiles (Carto Voyager Engine)
    return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
        <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
        <style>
          html, body, #map { width: 100%; height: 100%; margin: 0; padding: 0; background: #f4f3f0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
          .leaflet-attribution-flag, .leaflet-control-attribution { display: none !important; }
          
          /* Modern Circular Blue Location Dot */
          .user-location-wrap {
            width: 18px; height: 18px;
            display: flex; align-items: center; justify-content: center;
          }
          .user-location-outer {
            width: 16px; height: 16px; border-radius: 50%;
            background-color: #ffffff;
            display: flex; align-items: center; justify-content: center;
            box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25);
          }
          .user-location-inner {
            width: 10px; height: 10px; border-radius: 50%;
            background-color: #2563eb;
          }

          /* Pickup Location Pin Marker */
          .pickup-pin-container {
            display: flex; flex-direction: column; align-items: center; justify-content: flex-end;
            width: 32px; height: 48px;
            transition: transform 0.15s ease-out;
          }
          .pickup-pin-dragging {
            transform: translateY(-8px) scale(1.08);
          }
          .pin-head-black {
            width: 22px; height: 22px; border-radius: 50%;
            background-color: #000000;
            display: flex; align-items: center; justify-content: center;
            box-shadow: 0 3px 6px rgba(0,0,0,0.3);
            z-index: 2;
          }
          .pin-head-white {
            width: 16px; height: 16px; border-radius: 50%;
            background-color: #ffffff;
            display: flex; align-items: center; justify-content: center;
          }
          .pin-head-green {
            width: 11px; height: 11px; border-radius: 50%;
            background-color: #22c55e;
          }
          .pickup-pin-stem {
            width: 3px; height: 18px;
            background-color: #000000;
          }
          .pickup-pin-dot {
            width: 7px; height: 7px; border-radius: 50%;
            background-color: #000000;
            margin-top: -1px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.4);
          }

          .custom-car-icon {
            font-size: 26px; text-shadow: 0 2px 6px rgba(0,0,0,0.3);
          }
          .poi-pill {
            display: flex; align-items: center; gap: 5px;
            background: #ffffff; padding: 4px 10px; border-radius: 14px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.12); border: 1px solid rgba(0,0,0,0.06);
            font-size: 11px; font-weight: 600; color: #1e293b;
            white-space: nowrap;
          }
          .poi-badge {
            width: 18px; height: 18px; border-radius: 9px;
            display: flex; align-items: center; justify-content: center;
            font-size: 10px; color: #fff;
          }
        </style>
      </head>
      <body>
        <div id="map"></div>
        <script>
          var initLat = ${initLat};
          var initLng = ${initLng};
          var map = L.map('map', { zoomControl: false, attributionControl: false }).setView([initLat, initLng], 16);
          
          // Google Voyager Vector Tile Server
          L.tileLayer('${MODERN_MAP_TILE_URL}', {
            maxZoom: 19,
            subdomains: 'abcd',
          }).addTo(map);

          // 1. GPS User Location Dot
          var userIcon = L.divIcon({
            className: '',
            html: '<div class="user-location-wrap"><div class="user-location-outer"><div class="user-location-inner"></div></div></div>',
            iconSize: [18, 18], iconAnchor: [9, 9]
          });
          var userMarker = L.marker([initLat, initLng], { icon: userIcon }).addTo(map);

          // 2. Pickup Location Pin Marker
          var pinHtml = '<div id="pickupPin" class="pickup-pin-container">' +
                          '<div class="pin-head-black">' +
                            '<div class="pin-head-white">' +
                              '<div class="pin-head-green"></div>' +
                            '</div>' +
                          '</div>' +
                          '<div class="pickup-pin-stem"></div>' +
                          '<div class="pickup-pin-dot"></div>' +
                        '</div>';
          var pickupIcon = L.divIcon({
            className: '',
            html: pinHtml,
            iconSize: [32, 48],
            iconAnchor: [16, 48]
          });
          var pickupMarker = L.marker([initLat, initLng], { icon: pickupIcon, zIndexOffset: 1000 }).addTo(map);

          function postLocationChange(lat, lng) {
            var msg = JSON.stringify({
              type: 'PICKUP_LOCATION_CHANGE',
              latitude: lat,
              longitude: lng
            });
            if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
              window.ReactNativeWebView.postMessage(msg);
            } else if (window.parent && window.parent.postMessage) {
              window.parent.postMessage(msg, '*');
            }
          }

          map.on('movestart', function() {
            var el = document.getElementById('pickupPin');
            if (el) el.classList.add('pickup-pin-dragging');
          });

          map.on('move', function() {
            var center = map.getCenter();
            pickupMarker.setLatLng(center);
          });

          map.on('moveend', function() {
            var el = document.getElementById('pickupPin');
            if (el) el.classList.remove('pickup-pin-dragging');
            var center = map.getCenter();
            pickupMarker.setLatLng(center);
            postLocationChange(center.lat, center.lng);
          });

          // POIs
          var pois = ${JSON.stringify(POIS)};
          pois.forEach(function(p) {
            var poiIcon = L.divIcon({
              className: '',
              html: '<div class="poi-pill"><div class="poi-badge" style="background:' + p.color + ';">' + p.icon + '</div>' + p.name + '</div>',
              iconSize: [120, 24],
              iconAnchor: [60, 12]
            });
            L.marker([p.lat, p.lng], { icon: poiIcon }).addTo(map);
          });

          // Driver Cars
          var carsData = ${JSON.stringify(cars)};
          carsData.forEach(function(car) {
            var carIcon = L.divIcon({
              className: 'custom-car-icon',
              html: '<div style="transform: rotate(' + car.heading + 'deg);">🚘</div>',
              iconSize: [28, 28],
              iconAnchor: [14, 14]
            });
            L.marker([car.latitude, car.longitude], { icon: carIcon }).addTo(map);
          });

          // Listen for Recenter commands from React Native
          document.addEventListener('message', function(event) { handleRNMessage(event); });
          window.addEventListener('message', function(event) { handleRNMessage(event); });

          function handleRNMessage(event) {
            try {
              var rawData = event.data;
              var data = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
              if (data && data.type === 'RECENTER') {
                var currentZoom = map.getZoom() || 16;
                map.setView([data.latitude, data.longitude], currentZoom, { animate: true });
                pickupMarker.setLatLng([data.latitude, data.longitude]);
                userMarker.setLatLng([data.latitude, data.longitude]);
              }
            } catch(e) {}
          }
        </script>
      </body>
    </html>
  `;
  }, [apiKey]);

  // Handle external latitude/longitude changes from parent (e.g. locate button)
  useEffect(() => {
    if (
      lastEmittedCoordsRef.current &&
      Math.abs(lastEmittedCoordsRef.current.latitude - latitude) < 0.0001 &&
      Math.abs(lastEmittedCoordsRef.current.longitude - longitude) < 0.0001
    ) {
      return;
    }

    const message = JSON.stringify({
      type: 'RECENTER',
      latitude,
      longitude,
    });

    webViewRef.current?.postMessage(message);
  }, [latitude, longitude]);

  const handleMessage = (event: any) => {
    try {
      const rawData = event.nativeEvent ? event.nativeEvent.data : event.data;
      const data = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;

      if (data.type === 'PICKUP_LOCATION_CHANGE' && onPickupLocationChange) {
        lastEmittedCoordsRef.current = { latitude: data.latitude, longitude: data.longitude };
        onPickupLocationChange({ latitude: data.latitude, longitude: data.longitude });
      }
    } catch (e) {
      console.log('WebView message error:', e);
    }
  };

  if (Platform.OS === 'web' || Platform.OS === 'android' || Platform.OS === 'ios') {
    return (
      <View style={styles.container}>
        <WebView
          ref={webViewRef}
          originWhitelist={['*']}
          source={{ html: mapHTML }}
          style={StyleSheet.absoluteFill}
          scrollEnabled={true}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          onMessage={handleMessage}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        provider={PROVIDER_GOOGLE}
        style={StyleSheet.absoluteFill}
        customMapStyle={UBER_SILVER_MAP_STYLE}
        initialRegion={{
          latitude,
          longitude,
          latitudeDelta: 0.03,
          longitudeDelta: 0.03,
        }}
        onRegionChangeComplete={(region) => {
          if (onPickupLocationChange) {
            onPickupLocationChange({ latitude: region.latitude, longitude: region.longitude });
          }
        }}
      >
        <UrlTile urlTemplate={MODERN_MAP_TILE_URL} maximumZ={19} tileSize={256} />
        {/* User GPS location dot */}
        <Marker coordinate={{ latitude, longitude }}>
          <View style={styles.userDotOuter}>
            <View style={styles.userDotInner} />
          </View>
        </Marker>
      </MapView>

      {/* Floating Center Pickup Pin matching Uber standard */}
      <View style={styles.centerPinContainer} pointerEvents="none">
        <View style={styles.pinHeadBlack}>
          <View style={styles.pinHeadWhite}>
            <View style={styles.pinHeadGreen} />
          </View>
        </View>
        <View style={styles.pickupPinStem} />
        <View style={styles.pickupPinDot} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { ...StyleSheet.absoluteFill },
  userDotOuter: {
    width: 16, height: 16, borderRadius: 8,
    backgroundColor: '#ffffff',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3, elevation: 4,
  },
  userDotInner: {
    width: 10, height: 10, borderRadius: 5,
    backgroundColor: '#2563eb',
  },
  centerPinContainer: {
    position: 'absolute', top: '50%', left: '50%',
    marginLeft: -16, marginTop: -48,
    width: 32, height: 48,
    alignItems: 'center', justifyContent: 'flex-end',
    zIndex: 10,
  },
  pinHeadBlack: {
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: '#000000',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 4, elevation: 6,
  },
  pinHeadWhite: {
    width: 16, height: 16, borderRadius: 8,
    backgroundColor: '#ffffff',
    alignItems: 'center', justifyContent: 'center',
  },
  pinHeadGreen: {
    width: 11, height: 11, borderRadius: 5.5,
    backgroundColor: '#22c55e',
  },
  pickupPinStem: {
    width: 3, height: 18,
    backgroundColor: '#000000',
  },
  pickupPinDot: {
    width: 7, height: 7, borderRadius: 3.5,
    backgroundColor: '#000000',
    marginTop: -1,
  },
});


