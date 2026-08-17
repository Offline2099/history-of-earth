import { Service, inject, Signal, DOCUMENT, ElementRef, RendererFactory2 } from '@angular/core';

const TOOLTIP_DELAY_MS = 100;
const OFFSET_VERTICAL_PX = 5;
const MARGIN_HORIZONTAL_PX = 20;

type TooltipStatus = Signal<boolean>;
type HostRef = ElementRef<HTMLElement>;
type TooltipRef = Signal<ElementRef<HTMLElement> | undefined>;

@Service()
export class TooltipService {

  private document = inject(DOCUMENT);
  private window = this.document.defaultView;
  private rendererFactory = inject(RendererFactory2);
  private renderer = this.rendererFactory.createRenderer(null, null);

  showTooltip(isActive: TooltipStatus, host: HostRef, tooltip: TooltipRef): void {
    if (!this.window) return;
    this.window.setTimeout(() => {
      if (!isActive() || !tooltip()) return;
      this.setTooltipPosition(host.nativeElement, tooltip()!.nativeElement);
    }, TOOLTIP_DELAY_MS);
  }

  private setTooltipPosition(hostElement: HTMLElement, tooltipElement: HTMLElement): void {
    if (!this.window) return;
    const host = hostElement.getBoundingClientRect();
    const tooltip = tooltipElement.getBoundingClientRect();
    const toolpipTop = host.top + host.height / 2 > this.window.innerHeight / 2
      ? host.top - tooltip.height - OFFSET_VERTICAL_PX
      : host.bottom + OFFSET_VERTICAL_PX;
    let toolpipLeft = host.left + host.width / 2 > this.window.innerWidth / 2
      ? host.left - tooltip.width / 2
      : host.right - tooltip.width / 2;
    if (toolpipLeft < MARGIN_HORIZONTAL_PX) toolpipLeft = MARGIN_HORIZONTAL_PX;
    else if (toolpipLeft + tooltip.width > this.window.innerWidth - MARGIN_HORIZONTAL_PX)
      toolpipLeft = this.window.innerWidth - MARGIN_HORIZONTAL_PX - tooltip.width;
    this.renderer.setStyle(tooltipElement, 'top', `${toolpipTop}px`);
    this.renderer.setStyle(tooltipElement, 'left', `${toolpipLeft}px`);
  }

}
