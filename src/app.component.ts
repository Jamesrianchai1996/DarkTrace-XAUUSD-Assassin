
import { Component, signal, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MarketIntelService } from './services/market-intel.service';
import { MarkdownModule, provideMarkdown } from 'ngx-markdown';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule], // Markdown handled manually for simplicity in Applet or via innerHTML/formatting
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  private intelService = inject(MarketIntelService);

  // Signals for state
  activeTab = signal<'SCAN' | 'CHART'>('SCAN');
  
  // Market Scan State
  scanResult = signal<string | null>(null);
  scanSources = signal<any[]>([]);
  isScanning = signal<boolean>(false);
  
  // Chart Analysis State
  chartImage = signal<string | null>(null); // Base64
  analysisResult = signal<string | null>(null);
  isAnalyzing = signal<boolean>(false);

  // Upload Logic
  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();
      
      reader.onload = (e: any) => {
        // Remove data URL prefix to get raw base64
        const base64Raw = e.target.result;
        this.chartImage.set(base64Raw);
        const base64Data = base64Raw.split(',')[1];
        
        this.runChartAnalysis(base64Data);
      };
      
      reader.readAsDataURL(file);
    }
  }

  async runChartAnalysis(base64Data: string) {
    this.isAnalyzing.set(true);
    this.analysisResult.set(null);
    try {
      const result = await this.intelService.analyzeChart(base64Data);
      this.analysisResult.set(result);
    } catch (e) {
      this.analysisResult.set('⚠️ CONNECTION LOST. TARGET UPLOAD FAILED.');
    } finally {
      this.isAnalyzing.set(false);
    }
  }

  async runMarketScan() {
    this.isScanning.set(true);
    this.scanResult.set(null);
    this.scanSources.set([]);
    
    try {
      const result = await this.intelService.scanMarketSentiment();
      this.scanResult.set(result.text);
      this.scanSources.set(result.sources);
    } catch (e) {
      this.scanResult.set('⚠️ INTEL NETWORK DOWN. CANNOT RETRIEVE NEWS.');
    } finally {
      this.isScanning.set(false);
    }
  }

  // Format the text result for better display (Bold logic)
  formatOutput(text: string | null): string {
    if (!text) return '';
    // Simple HTML formatting for the terminal look
    return text
      .replace(/\*\*(.*?)\*\*/g, '<span class="text-neon-gold font-bold">$1</span>')
      .replace(/\[SIGNAL STATUS\]/, '<span class="text-neon-green font-bold text-xl block mb-2 border-b border-gray-800 pb-2">[SIGNAL STATUS]</span>')
      .replace(/\n/g, '<br>');
  }
  
  setTab(tab: 'SCAN' | 'CHART') {
    this.activeTab.set(tab);
  }
}
