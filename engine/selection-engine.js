
/* HVAC Engineering Selection Engine
   Architecture: catalog data -> engineering filters -> ranking -> explanation.
*/
export function calculateTargetNeck(sheetWidthMm, rules) {
  if (sheetWidthMm == null || sheetWidthMm === "") return null;
  const width = Number(sheetWidthMm);
  if (!Number.isFinite(width) || width <= rules.sheet_clearance_mm) return null;
  return width - rules.sheet_clearance_mm;
}

export function evaluatePoint(point, requiredCfm, app, targetNeckMm, rules) {
  const reasons = [];
  if (point.cfm < requiredCfm - rules.airflow_shortfall_cfm)
    reasons.push(`Airflow ${point.cfm} CFM is below the ${rules.airflow_shortfall_cfm} CFM tolerance`);
  if (point.vk_fpm > app.max_vk + rules.vk_tolerance_fpm)
    reasons.push(`Vk ${point.vk_fpm} FPM exceeds allowed application limit ${app.max_vk + rules.vk_tolerance_fpm} FPM`);
  if (point.nc_upper > app.max_nc)
    reasons.push(`NC ${point.nc_band} exceeds application limit NC${app.max_nc}`);
  if (targetNeckMm != null && point.physical_neck_mm > targetNeckMm)
    reasons.push(`Physical neck ${point.physical_neck_mm} mm exceeds target maximum ${targetNeckMm} mm`);
  return { ...point, valid: reasons.length === 0, reasons };
}

export function selectBest(catalog, requiredCfm, appId, sheetWidthMm, rules) {
  const app = catalog.applications.find(a => a.id === appId);
  if (!app) throw new Error("Application not found.");
  if (!(requiredCfm > 0)) throw new Error("Required airflow must be positive.");

  const targetNeckMm = calculateTargetNeck(sheetWidthMm, rules);
  const evaluated = catalog.performance.map(p =>
    evaluatePoint(p, requiredCfm, app, targetNeckMm, rules)
  );
  const valid = evaluated.filter(p => p.valid);

  // Hard constraints are complete before ranking.
  // Ranking preference follows the user's demonstrated manual method:
  // smallest listed catalog size first; inside that size:
  // exact/above airflow preferred, closest airflow, then lower Vk, then lower NC.
  const sizes = [...new Set(valid.map(p => p.listed_size))]
    .sort((a,b) => parseFloat(a) - parseFloat(b));

  if (!sizes.length) {
    return { ok:false, app, targetNeckMm, evaluated, reason:"No valid performance point." };
  }

  const selectedSize = sizes[0];
  const candidates = valid.filter(p => p.listed_size === selectedSize).sort((a,b) => {
    const aShort = a.cfm < requiredCfm, bShort = b.cfm < requiredCfm;
    if (aShort !== bShort) return aShort ? 1 : -1;
    const ae = Math.abs(a.cfm-requiredCfm), be = Math.abs(b.cfm-requiredCfm);
    if (ae !== be) return ae-be;
    if (a.vk_fpm !== b.vk_fpm) return a.vk_fpm-b.vk_fpm;
    return a.nc_upper-b.nc_upper;
  });

  return {
    ok:true, app, targetNeckMm, selected:candidates[0],
    evaluated, sameSizeValid:candidates,
    rejectedSameSize:evaluated.filter(p => p.listed_size === selectedSize && !p.valid)
  };
}
