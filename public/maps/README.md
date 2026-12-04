# Country maps

Regional outlines: Natural Earth 1:10m Admin 0 Map Units, public domain. Simplified with topology preservation at 0.008 degrees and five decimal coordinates. Yellow fill uses the same rings as the boundary; interior rings use even-odd fill. Neighboring countries use the same source and tolerance. World locator uses the existing lighter geometry.

Source: https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_10m_admin_0_map_units.geojson
License: https://www.naturalearthdata.com/about/terms-of-use/

Regenerate with `python scripts/upgrade-geography.py` (requires Shapely). This writes geography.json plus 16 local geometry chunks. No third-party map requests occur while playing. England and the United Kingdom have separate definitions. Geographic bounds include the selected map unit's islands; longitude wrapping covers the USA and New Zealand across the date line. Natural Earth map units define territorial scope and disputed boundaries; these are educational maps.
