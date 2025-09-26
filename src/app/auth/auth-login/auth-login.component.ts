import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, inject, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../service/auth.service';
import { RenderService } from '../../shared/service/render.service';



const REQ_USERNAME_INPUT =[

    Validators.required,
    Validators.minLength(5),
    Validators.maxLength(26)

];

const REQ_PWD_IMPUT=[

  Validators.required,
  Validators.minLength(8),
  Validators.maxLength(20)

]

@Component({
  selector: 'app-auth-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './auth-login.component.html',
  styleUrl: './auth-login.component.css'
})
export default class AuthLoginComponent implements OnInit, AfterViewInit, OnDestroy{
  

  public formLogin! : FormGroup;
  public fb         = inject(FormBuilder);
  public authService= inject(AuthService);

  private renderizarIndexLoad =inject(RenderService);
  private renderer            =inject(Renderer2);

  public routers    = inject(Router);
  public isError    = false;
  public fadeOutError =false;
  public message      ='';


  ngOnInit(): void {
    
      this.formLogin=this.fb.group({

        username:['', REQ_USERNAME_INPUT],
        password:['', REQ_PWD_IMPUT]

      });

  }

  onSubmit(): void{

    console.log('Formulario enviado');

    const {username, password}= this.formLogin.value;
    this.isError=false;

    if(this.formLogin.valid){

       this.authService.login(username, password).subscribe({


          next: () =>{

              console.log('Login exitoso. El effect se encargará de la redirección.');

          },
          error: (err) => {
            console.error('Error al iniciar sesión', err.message);
            this.showErrorMessage(err.message);
            this.isError=true;
          }

       });

    }else{
      this.showErrorMessage('Usuario o clave incorrectos, por favor verifique sus datos');
      this.isError=true;
      this.formLogin.reset();
    }


  }

  showErrorMessage(msg: string) {

      this.fadeOutError = false;
      this.isError      = true;

      setTimeout(() => {
          this.message = msg;
          this.isError = true;

          setTimeout(() => {
            this.fadeOutError = true;
          }, 2500);

          setTimeout(() => {
            this.isError = false;
          }, 3000);
      }, 10);

  }

  ngAfterViewInit(): void {
    this.renderizarIndexLoad.applyTheme('loginTheme',true,this.renderer);
  }

  ngOnDestroy(): void {
    this.renderizarIndexLoad.applyTheme('loginTheme',false,this.renderer);
  }

}


