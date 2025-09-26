import { AfterViewInit, Component, inject, OnDestroy, Renderer2 } from '@angular/core';
import { AuthService } from '../../auth/service/auth.service';
import { RenderService } from '../../shared/service/render.service';

@Component({
  selector: 'app-dashboard',
  standalone:true,
  imports: [],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export default  class DashboardComponent implements  AfterViewInit, OnDestroy{

  public authService          = inject(AuthService);
  private renderizarIndexLoad = inject(RenderService);
  private renderer            = inject(Renderer2);

  logout():void{
      this.authService.logout();
  }

  ngAfterViewInit(): void {
    this.renderizarIndexLoad.applyTheme('dashboardPowerBITheme',true,this.renderer);
  }

  ngOnDestroy(): void {
    this.renderizarIndexLoad.applyTheme('dashboardPowerBITheme',false,this.renderer);
  }

}
