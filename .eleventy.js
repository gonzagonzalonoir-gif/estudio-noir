module.exports = function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/img");
  eleventyConfig.addPassthroughCopy("src/js");
  eleventyConfig.addPassthroughCopy("src/admin/config.yml");
  eleventyConfig.setDataDeepMerge(true);

  // Deja solo los dígitos de un teléfono para armar el link de WhatsApp (wa.me).
  // Agrupa el campo "estado" de /admin para el filtro de Proyectos.
  eleventyConfig.addFilter("grupoEstado", function (estado) {
    var e = (estado || "").toLowerCase();
    if (e.indexOf("construida") !== -1) return "construida";
    if (e.indexOf("construcción") !== -1 || e.indexOf("obra") !== -1) return "obra";
    return "proyecto";
  });
  eleventyConfig.addFilter("soloDigitos", function (valor) {
    return String(valor || "").replace(/\D/g, "");
  });

  eleventyConfig.addCollection("proyectos", function (collectionApi) {
    return collectionApi.getFilteredByGlob("src/proyectos/*.md").sort(function (a, b) {
      return (a.data.orden || 0) - (b.data.orden || 0);
    });
  });

  return {
    dir: { input: "src", output: "_site", includes: "_includes" },
  };
};
