import express from "express";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";

const { Router } = express;
const route = Router();
const apiDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const siteRoot = path.dirname(apiDirectory);
let combinedSpecPromise;

export default (app) => {
  app.get("/", async (req, res, next) => {
    try {
      res.json(await getCombinedSpec());
    } catch (error) {
      next(error);
    }
  });

  return route;
};

function getCombinedSpec() {
  if (!combinedSpecPromise) {
    combinedSpecPromise = buildCombinedSpec().catch(error => {
      // Allow a later request to retry if a fragment is temporarily invalid.
      combinedSpecPromise = null;
      throw error;
    });
  }
  return combinedSpecPromise;
}

async function buildCombinedSpec() {
  const spec = await loadSpec(path.join(apiDirectory, "spec.yaml"));
  if (!spec.openapi || !spec.info || !spec.paths) {
    throw new Error("Core api/spec.yaml must define openapi, info, and paths");
  }

  for (const mod of global.mods || []) {
    const fragmentPath = path.join(siteRoot, "mods", mod.id, "api", "spec.yaml");
    let fragment;
    try {
      fragment = await loadSpec(fragmentPath);
    } catch (error) {
      if (error.code === "ENOENT") continue;
      throw error;
    }
    mergeFragment(spec, fragment, mod.id);
  }

  return spec;
}

async function loadSpec(filePath) {
  const contents = await fs.readFile(filePath, "utf8");
  const spec = YAML.parse(contents);
  if (!spec || typeof spec !== "object" || Array.isArray(spec)) {
    throw new Error(`OpenAPI fragment must be a YAML mapping: ${filePath}`);
  }
  return spec;
}

function mergeFragment(spec, fragment, modId) {
  for (const [section, entries] of Object.entries(fragment)) {
    if (section === "openapi" || section === "info" || section === "servers") {
      continue;
    }
    if (section === "paths") {
      for (const [routePath, pathItem] of Object.entries(entries || {})) {
        if (Object.hasOwn(spec.paths, routePath)) {
          throw new Error(`OpenAPI path collision at ${routePath} in module ${modId}`);
        }
        spec.paths[routePath] = pathItem;
      }
    } else if (section === "components") {
      spec.components ||= {};
      for (const [componentType, components] of Object.entries(entries || {})) {
        spec.components[componentType] ||= {};
        for (const [name, definition] of Object.entries(components || {})) {
          if (Object.hasOwn(spec.components[componentType], name)) {
            throw new Error(`OpenAPI component collision at ${componentType}.${name} in module ${modId}`);
          }
          spec.components[componentType][name] = definition;
        }
      }
    } else if (section === "tags") {
      spec.tags ||= [];
      const knownTags = new Set(spec.tags.map(tag => tag.name));
      for (const tag of entries || []) {
        if (!knownTags.has(tag.name)) {
          spec.tags.push(tag);
          knownTags.add(tag.name);
        }
      }
    } else if (!Object.hasOwn(spec, section)) {
      spec[section] = entries;
    }
  }
}
