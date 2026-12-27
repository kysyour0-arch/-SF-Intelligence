(function (global) {
  "use strict";

  const CURRENT_KEY = "sf_intelligence_characters_v2";
  const LEGACY_KEY = "sf_intelligence_characters_v1";
  const SCHEMA_VERSION = 2;

  function parseArray(key) {
    try {
      const value = JSON.parse(global.localStorage.getItem(key) || "null");
      return Array.isArray(value) ? value : null;
    } catch {
      return null;
    }
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function loadCharacters(createId) {
    const current = parseArray(CURRENT_KEY);
    if (current) return current;

    const legacy = parseArray(LEGACY_KEY) || [];
    return legacy.map((character) => ({
      ...character,
      id: character.id || createId(),
      schemaVersion: SCHEMA_VERSION,
      history: Array.isArray(character.history) ? character.history : []
    }));
  }

  function saveCharacters(characters) {
    if (!Array.isArray(characters)) {
      throw new TypeError("Lista postaci musi być tablicą.");
    }

    const serialized = JSON.stringify(characters);
    global.localStorage.setItem(CURRENT_KEY, serialized);

    // Verify persistence before the UI reports a successful save.
    const stored = global.localStorage.getItem(CURRENT_KEY);
    if (stored !== serialized) {
      throw new Error("Nie udało się zweryfikować zapisu profili.");
    }

    return { count: characters.length, schemaVersion: SCHEMA_VERSION };
  }

  function inspect() {
    const current = parseArray(CURRENT_KEY);
    const legacy = parseArray(LEGACY_KEY);
    return {
      currentCount: current ? current.length : 0,
      legacyCount: legacy ? legacy.length : 0,
      currentValid: current !== null,
      legacyValid: legacy !== null
    };
  }

  global.SFIntelligenceProfileStore = Object.freeze({
    schemaVersion: SCHEMA_VERSION,
    keys: Object.freeze({ current: CURRENT_KEY, legacy: LEGACY_KEY }),
    loadCharacters,
    saveCharacters,
    inspect
  });
})(window);
