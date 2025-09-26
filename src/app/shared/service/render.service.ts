import { DOCUMENT } from '@angular/common';
import { inject, Injectable, Renderer2 } from '@angular/core';
import { typePlantilla } from '../interfaces/themeType';
import { SelectThemeOptions } from '../interfaces/themeOptions';

@Injectable({
  providedIn: 'root'
})


export class RenderService {


  private doc = inject(DOCUMENT);
  private loadedAssetIds: string[] = [];

  private getThemeOptions(themeName: keyof typeof typePlantilla): SelectThemeOptions {

    console.log(themeName)

      switch (themeName) {

            case 'loginTheme':
                        return typePlantilla[themeName].plantillaLogin;

            case 'dashboardPowerBITheme':
                        return typePlantilla[themeName].plantillaDashboard;

            default:
                        throw new Error(`Theme ${themeName} no reconocido`);
      }
  }

applyTheme(themeName: keyof typeof typePlantilla, enabled = true, renderer: Renderer2) {
  
  const themeOptions = this.getThemeOptions(themeName);

  if (enabled) {

    this.loadAssets(themeOptions, renderer);

    if (themeOptions.styleBody) {
      this.setBackgroundImage(themeOptions.styleBody, enabled, renderer);
    }

    if (themeOptions.addClassbody) {
      themeOptions.addClassbody.forEach(cls => {
        if (cls && cls.trim().length > 0) {  // ⚡ evita vacíos
          renderer.addClass(this.doc.body, cls.trim());
        } else {
          console.warn("⚠️ Clase vacía detectada en applyTheme, se omite");
        }
      });
    }

  } else {

    this.removeAssets(renderer);

    if (themeOptions.addClassbody) {
      themeOptions.addClassbody.forEach(cls => {
        if (cls && cls.trim().length > 0) {  // ⚡ igual control en remove
          renderer.removeClass(this.doc.body, cls.trim());
        }
      });
    }

  }
}


  loadAssets(themeOptions: SelectThemeOptions,renderer: Renderer2) {

    themeOptions.loadLinkCss.forEach((cssLink:any, index:number) => {

        // Cargar el archivo CSS
        const link = renderer.createElement('link');

        renderer.setAttribute(link, 'href', cssLink);
        renderer.setAttribute(link, 'rel', 'stylesheet');
        renderer.setAttribute(link, 'type', 'text/css');
        renderer.setAttribute(link, 'media', 'print');
        renderer.setAttribute(link, 'onload', 'this.media=\'all\'');

        renderer.setAttribute(link, 'id', themeOptions.idCss[index]);

        this.loadedAssetIds.push(themeOptions.idCss[index]);

        renderer.appendChild(this.doc.head, link);

    });

    // Cargar el archivo JS
  this.loadScriptsSequentially(themeOptions.loadLinkjs, themeOptions.idJs, renderer).then(() => {

    console.log('✅ Todos los scripts JS fueron cargados secuencialmente');

  }).catch(err => {

    console.error('❌ Error al cargar los scripts:', err);
    
  });

    console.log('✅ Assets cargados con Renderer2 desde componente Login');
  }

  loadScriptsSequentially(scripts: string[], ids: string[], renderer: Renderer2): Promise<void> {

    return scripts.reduce((prevPromise, scriptSrc, index) => {

      return prevPromise.then(() => {

        return new Promise<void>((resolve, reject) => {

          // ⚡ Controlar vacíos
          if (!scriptSrc || scriptSrc.trim().length === 0) {
            console.warn(`⚠️ Script vacío en índice ${index}, se omite`);
            resolve(); // continuar con el siguiente
            return;
          }

          const script = renderer.createElement('script');
          renderer.setAttribute(script, 'src', scriptSrc);
          renderer.setAttribute(script, 'id', ids[index] || `script-${index}`);
          
          script.onload = () => {
            console.log(`✅ Script cargado: ${scriptSrc}`);
            this.loadedAssetIds.push(ids[index]);
            resolve();
          };

          script.onerror = () => reject(`Error cargando script: ${scriptSrc}`);
          renderer.appendChild(this.doc.body, script);
        });

      });

    }, Promise.resolve());
  }


  removeAssets(renderer: Renderer2) {

    this.loadedAssetIds.forEach(id => {

      const element = this.doc.getElementById(id);

      if (element) {
        renderer.removeChild(element.parentNode, element);
        console.log(`🧹 Asset eliminado: ${id}`);
      }

    });

    // Limpiar el array
    this.loadedAssetIds = [];

  }

  setBackgroundImage(styleBody: string,enabled=true,renderer: Renderer2) {

    const body = this.doc.body;

    if(enabled){

      renderer.setStyle(body, 'backgroundImage', styleBody);
      console.log('✅ Background image set on body');

    }else{

      renderer.removeStyle(body, 'backgroundImage');
      console.log('✅ Background image no pressent in body');
    }

  }

}
