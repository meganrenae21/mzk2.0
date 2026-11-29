import { DateTime } from 'luxon';
import YAML from "yaml"
import markdownIt from "markdown-it"
import markdownItAttrs from "markdown-it-attrs"
import markdownItBracketedSpans from 'markdown-it-bracketed-spans'
import { container } from "@mdit/plugin-container"
import InterLinker from "@photogabble/eleventy-plugin-interlinker"


export const config = {
    dir: {
        input: "src",
        includes: "_includes",
        layouts: "_layouts",
        data: "_data",
        output: "_site"
    },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    templateFormats: ["html", "md", "njk"]
}

export default function (eleventyConfig) {
	eleventyConfig.addGlobalData("permalink", () => {
		return (data) =>
			`${data.page.filePathStem}.${data.page.outputFileExtension}`;
	});

	eleventyConfig.addUrlTransform((page) => {
		if (page.url.endsWith(".html")) {
			return page.url.slice(0, -1 * ".html".length);
		}
	});

    eleventyConfig.addPassthroughCopy("src/css/styles.css")

    eleventyConfig.setTemplateFormats([
        "md", "njk", "html",
    ])

    eleventyConfig.addCollection("pages", function (collectionsApi) {
        return collectionsApi.getFilteredByGlob("src/notes/**/*")
    })

    eleventyConfig.addCollection("references", function (collectionsApi) {
        return collectionsApi.getFilteredByGlob("src/notes/references/**/*")
    })

    eleventyConfig.addCollection("definitions", function (collectionsApi) {
        return collectionsApi.getFilteredByGlob("src/notes/definitions/**/*")
    })

    eleventyConfig.addCollection("marginalia", function (collectionsApi) {
        return collectionsApi.getFilteredByGlob("src/notes/marginalia/**/*")
    })

    eleventyConfig.addCollection("responses", function (collectionsApi) {
        return collectionsApi.getFilteredByGlob("src/notes/responses/**/*")
    })

    eleventyConfig.addCollection("concepts", function (collectionsApi) {
        return collectionsApi.getFilteredByGlob("src/notes/concepts/**/*")
    })

    eleventyConfig.addCollection("categories", function (collectionsApi) {
        return collectionsApi.getFilteredByGlob("src/categories/*.md")
    })

    eleventyConfig.addCollection("tags", function (collectionsApi) {
    const tags = new Set();
    collectionsApi.getAll().forEach(function (item) {
        if ("tags" in item.data) {
            let tagsList = item.data.tags;
            if (typeof tagsList === "string") {
                tagsList = [tagsList];
            }
            for (const tag of tagsList) {
                tags.add(tag)
            }
        }
    })
    return [...tags].sort();
})

    eleventyConfig.addDataExtension("yaml", (contents) => YAML.parse(contents));
    eleventyConfig.addDataExtension("yml", (contents) => YAML.parse(contents));

    eleventyConfig.addFilter("shortDate", (dateObj) => {
        return DateTime
        .fromJSDate(dateObj, {zone: "utc"})
        .toFormat("LLL dd, yyyy")
    })
    eleventyConfig.addFilter("where", function(array, key, value){
        return array.filter(item => item[key] == value)
    })

    eleventyConfig.addFilter("includes", function(array, value) {
        return array.filter(item => item.includes(value))
    })

    eleventyConfig.addFilter("whereIncludes", function(array, path, value) {
        return array.filter(item => {
            const target = path
                .split(".")
                .reduce((obj, key) => obj?.[key], item);
            
            return Array.isArray(target) && target.includes(value);
        })
    })

    const mdoptions = {
        html: true,
        breaks: true,
        linkify: true,
    };
    const markdownLib = markdownIt(mdoptions).use(markdownItBracketedSpans).use(markdownItAttrs, {
        leftDelimiter: '{',
        rightDelimiter: '}',
        allowedAttributes: []
    }).use(container, {
        name: "content-box-red",
    }).use(container, {
        name: "content-box-green",
    }).use(container, {
        name: "content-box",
    });
    eleventyConfig.setLibrary("md", markdownLib)

    eleventyConfig.addFilter("markdown", value => {
        return markdownLib.renderInline(value);
    })

    eleventyConfig.addPlugin(InterLinker, {
        defaultLayoutLang: "md",
        layoutTemplateLangKey: "md"
    })
}

