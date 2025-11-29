/**
 * Translation Client
 * Handles text translation using Google Cloud Translate API
 */

export interface TranslateConfig {
  apiUrl: string;
}

export interface TranslationResult {
  originalText: string;
  translatedText: string;
  sourceLanguage: string;
  targetLanguage: string;
}

export class TranslateClient {
  private config: TranslateConfig;

  constructor(config: TranslateConfig) {
    this.config = config;
  }

  /**
   * Translate text to target language
   */
  async translate(
    text: string,
    targetLanguage: string,
    sourceLanguage?: string
  ): Promise<TranslationResult> {
    try {
      const response = await fetch(`${this.config.apiUrl}/api/translate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          target: targetLanguage,
          source: sourceLanguage || 'auto',
        }),
      });

      if (!response.ok) {
        throw new Error(`Translation failed: ${response.statusText}`);
      }

      const data = await response.json();
      return {
        originalText: text,
        translatedText: data.translatedText || text,
        sourceLanguage: data.sourceLanguage || 'auto',
        targetLanguage: targetLanguage,
      };
    } catch (error) {
      console.error('Translation error:', error);
      // Return original text on error
      return {
        originalText: text,
        translatedText: text,
        sourceLanguage: 'auto',
        targetLanguage: targetLanguage,
      };
    }
  }

  /**
   * Batch translate multiple texts
   */
  async translateBatch(
    texts: string[],
    targetLanguage: string,
    sourceLanguage?: string
  ): Promise<TranslationResult[]> {
    const promises = texts.map((text) =>
      this.translate(text, targetLanguage, sourceLanguage)
    );
    return Promise.all(promises);
  }
}

