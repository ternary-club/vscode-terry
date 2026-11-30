export type CompilerSetting = "terrycPath" | "trumanPath";

export interface SourceLanguage {
  id: string;
  extension: string;
  compiler: string;
  setting: CompilerSetting;
  problemMatcher: string;
}

export const SOURCE_LANGUAGES: readonly SourceLanguage[] = [
  { id: "terry", extension: ".try", compiler: "terryc", setting: "terrycPath", problemMatcher: "$terryc" },
  { id: "truman", extension: ".tru", compiler: "truman", setting: "trumanPath", problemMatcher: "$truman" },
];

export const languageById = (id: string): SourceLanguage | undefined =>
  SOURCE_LANGUAGES.find((language) => language.id === id);

export const languageOfFile = (file: string): SourceLanguage | undefined =>
  SOURCE_LANGUAGES.find((language) => file.endsWith(language.extension));
