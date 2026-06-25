// ==UserScript==
// @name         GeoFS Chi Laika Menu & Settings Integration
// @namespace    https://github.com
// @version      6.5
// @description  Forced native injection alongside third-party vehicle addons.
// @author       AndesApps
// @match        *://://geo-fs.com*
// @match        *://*.://geo-fs.com*
// @match        *://://geo-fs.com?*
// @match        https://www.geo-fs.com/geofs.php?v=3.9
// @match        *://*.://geo-fs.com?*
// @run-at       document-end
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    const HOVERBUS_ID = "chilaika_8888"; 
    const MODEL_URL = "https://raw.githubusercontent.com/AndesAppsbyAndes/Chi-Laika/refs/heads/main/Silver.glb";
    let baseHoverHeight = 15; 

    const hoverbusDefinition = {
        name: "Chi Laika Hoverbus",
        model: MODEL_URL,
        parameters: {
            weight: 8500,          
            thrust: 14000,         
            cruiseSpeed: 120,      
            dragFactor: 0.08,      
            stalls: false,         
            cameraTransform: [0, -18, 5] 
        }
    };

    function forceMenuRegistration() {
        if (typeof geofs !== 'undefined' && geofs.aircraft && geofs.aircraft.list && geofs.aircraft.models) {
            
            // Set definitions safely
            geofs.aircraft.models[HOVERBUS_ID] = hoverbusDefinition;

            if (!geofs.aircraft.list[HOVERBUS_ID]) {
                geofs.aircraft.list[HOVERBUS_ID] = {
                    name: "Chi Laika Hoverbus (Maglev)",
                    id: HOVERBUS_ID,
                    visible: true,
                    icon: "/images/aircraft/paraglider_thumb.png" 
                };

                // Re-render user interface list elements safely
                if (window.ui && typeof ui.initAircraftMenu === 'function') {
                    ui.initAircraftMenu();
                    console.log("🚀 Chi Laika successfully loaded into your Native Aircraft List!");
                }
            }
        }
    }

    function runMaglevPhysics() {
        if (!geofs.aircraft.instance || geofs.aircraft.instance.id !== HOVERBUS_ID) return;
        
        const values = geofs.animation.values;
        if (!values || !geofs.aircraft.instance.rigidBody) return;

        // Grabs custom bindings defined inside Options -> Controls settings panel
        const genericPitchInput = values.pitchInput || 0; 

        let targetHoverHeight = baseHoverHeight - (genericPitchInput * 45); 
        targetHoverHeight = Math.max(5, Math.min(80, targetHoverHeight)); 

        const currentAltitude = values.altitude; 
        const groundElevation = values.groundElevation || 0; 
        const heightAboveGround = currentAltitude - groundElevation;

        const error = targetHoverHeight - heightAboveGround;
        let magneticRepulsion = error * 0.15; 

        if (heightAboveGround < 2) magneticRepulsion = 0.5; 

        geofs.aircraft.instance.rigidBody.vVelocity = magneticRepulsion;
        geofs.aircraft.instance.rigidBody.pitch *= 0.85;
        geofs.aircraft.instance.rigidBody.roll *= 0.85;
    }

    // High frequency loop ensures injection happens even if other scripts clear the menu
    setInterval(forceMenuRegistration, 1500); 
    setInterval(runMaglevPhysics, 20);
})();
