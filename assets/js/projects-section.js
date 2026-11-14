class ProjectsSection extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <style>
        /* Default: Desktop/Tablet - show reveal-elements, hide mobile */


        #reveal-elements-mobile {
          display: none;
        }

        /* Mobile - hide desktop, show mobile */
        @media (max-width: 768px) {
          #reveal-elements {
            display: none;
          }

          #reveal-elements-mobile {
            display: block;
          }
        }

        /* Desktop/Tablet - show desktop, hide mobile */
        @media screen and (min-width: 768px) {


          #reveal-elements-mobile {
            display: none;
          }
        }
      </style>

      <section id="reveal-elements" class="projects" aria-labelledby="projects-heading">
      <h2 id="projects-heading" class="sr-only">Projects</h2>
      <!--left column start-->
      <span class="anchor"></span>
      <div class="column">
           <!--## PROJECT 1 ##-->
          <div class="project project-left parallax" id="project1" data-speed="0.3">

              <div class="flex proj-wrap p-wrap-left-1">
                  <div class="number-col"><img class="number no-1" src="assets/images/0-1.svg" loading="lazy" alt=""></div>
                  <div class="right-of-number">
                      <div class="image-container">
                  <img class="thumbnail static-image" src="assets/images/cynergy-screenshots-thumbnail.png" loading="lazy" alt="Redesigned CoStar Group intranet homepage and navigation screens">
                 <!-- <img src="assets/images/sparkle-one.gif" alt="Animated GIF" class="animated-gif">-->
              </div>
              <div class="description-cont">
                  <p class="taxonomy">UX RESEARCH & DESIGN</p>
                  <h3 class="section-header">Global intranet redesign: Built around tasks, not teams</h3>
                  <p class="biriyani-light description">I rebuilt CoStar Group’s intranet navigation and homepage around the tasks 7,000+ employees actually come to do, not the org chart.</p>
                  <a href="pages/cynergy-ia-redesign" class="gradient-button">View case study<span class="sr-only">: Cynergy IA Redesign</span></a>
                </div>
                </div>
              </div>
          </div>

          <!--## PROJECT 3 ##-->
          <div class="project project-left parallax" id="project3" data-speed="0.2">

              <div class="proj-wrap p-wrap-left-2">
                  <img class="number no-3" src="assets/images/0-3.svg" loading="lazy" alt="">
            <br>
            <div class="image-container">
            <img class="thumbnail-left thumb static-image" src="assets/images/budgie-thumbnail.png" loading="lazy" alt="Budgie app showing a smart shopping list interface">
            <!-- <img src="assets/images/sparkle-one.gif" alt="Animated GIF" class="animated-gif">-->
          </div>
          <div class="description-cont">
          <p class="taxonomy">UX DESIGN</p>
            <h3 class="section-header">Budgie: Shop smarter. Spend&nbsp;less.</h3>
              <p class="biriyani-light description ">How market research and UX strategy informed the design of a budget-driven shopping assistant.  </p>
              <a href="pages/budgie" class="gradient-button">View case study<span class="sr-only">: Budgie, your budget buddy</span></a>
              </div>
      </div>
          </div>
            <!--## PROJECT 5 ##-->
            <div class="project project-left parallax" id="project5" data-speed="0.3">

              <div class="flex proj-wrap p-wrap-left-3">
                  <div class="number-col"><img class="number no-5" src="assets/images/0-5.svg" loading="lazy" alt=""></div>
                  <div class="right-of-number">
                      <div class="image-container">
          <img class="thumbnail-left thumb static-image" src="assets/images/demo-form-thumbnail.png" loading="lazy" alt="Sales form UI with country selection dropdown and autocomplete">
          <!-- <img src="assets/images/sparkle-one.gif" alt="Animated GIF" class="animated-gif">-->
        </div>
        <div class="description-cont">
        <p class="taxonomy">UX DEVELOPMENT</p>
          <h3 class="section-header">Sales Capture Forms - Country Selection feature</h3>
          <p class="biriyani-light description ">An addition of a comprehensive country selection list paired with an autocomplete feature to streamline the form filling process, improving quality of leads and location data captured.  </p>
        <a href="pages/form-optimisation" class="gradient-button">View case study<span class="sr-only">: Sales Capture Forms country selection</span></a>
        </div>
                </div>
              </div>
          </div>
           <!--## PROJECT 7 START##
           <div class="project project-left parallax" id="project7" data-speed="0.3">

              <div class="flex proj-wrap p-wrap-left-1">
                  <div class="number-col"><img class="number no-7" src="assets/images/0-7.svg" loading="lazy" alt=""></div>
                  <div class="right-of-number">
                      <div class="image-container">
                  <img class="thumbnail static-image" src="assets/images/photography-brochure.png" loading="lazy" alt="CoStar Photography Brochure cover">
                 <img src="assets/images/sparkle-one.gif" alt="Animated GIF" class="animated-gif">
              </div>
              <div class="description-cont">
                  <p class="taxonomy">GRAPHIC DESIGN</p>
                  <h3 class="section-header">CoStar Photography Brochure</h3>
                  <p class="biriyani-light description">A printed brochure showcasing CoStar's architectural photography, including the new brand identity, with a fresh look and&nbsp;feel.   </p>
                  <a href="" class="gradient-button">View case study<span class="sr-only">: CoStar Photography Brochure</span></a>
                  </div>
                </div>
              </div>
          </div>
          ## PROJECT 7 END ##-->
      </div>
      <!--left column end-->
      <!--right column start-->
      <div class="column">
          <!--## PROJECT 2 ##-->
          <div class="project project-right parallax" id="project2" data-speed="0.35">
            <div class="proj-wrap p-wrap-right-1">
              <img class="number no-2" src="assets/images/0-2.svg" loading="lazy" alt="">
        <br>
        <div class="image-container">
                  <img class="thumbnail static-image" src="assets/images/funds-thumbnail.png" loading="lazy" alt="CoStar Funds Information campaign landing page design">
                 <!-- <img src="assets/images/sparkle-one.gif" alt="Animated GIF" class="animated-gif">-->
              </div>
              <div class="description-cont">
                  <p class="taxonomy">DIGITAL DESIGN&nbsp;&nbsp;|&nbsp;&nbsp;MARKETING</p>
                  <h3 class="section-header">Funds information campaign</h3>

                  <p class="biriyani-light description">Concept, design and development of a campaign promoting CoStar's new Funds Information product  feature which became our top-performing campaign of&nbsp;2024.  </p>

                  <a href="pages/funds-campaign" class="gradient-button">View case study<span class="sr-only">: Funds information campaign</span></a>
                  </div>
  </div>
          </div>


          <!--## PROJECT 4 ##-->
          <div class="project project-right parallax" id="project4" data-speed="0.35">
              <div class="proj-wrap p-wrap-right-2">
                <img class="number no-4" src="assets/images/0-4.svg" loading="lazy" alt="">
          <br>
          <div class="image-container">
        <img class="thumbnail-left thumb static-image" src="assets/images/costar-mockup-browser.png" loading="lazy" alt="CoStar redesigned website shown in a browser mockup">
        <!-- <img src="assets/images/sparkle-one.gif" alt="Animated GIF" class="animated-gif">-->
      </div>
      <div class="description-cont">
      <p class="taxonomy">WEB DESIGN & DEVELOPMENT</p>
        <h3 class="section-header">CoStar website redesign</h3>
        <p class="biriyani-light description" >Redesign and rebuild of CoStar's website, refreshing the look and feel in line with the company's updated brand identity. Focused on modernising the visual design and enhancing the overall user experience.  </p>
      <a href="pages/costar-reskin" class="gradient-button">View case study<span class="sr-only">: CoStar website redesign</span></a>
      </div>
    </div>
            </div>
             <!--## PROJECT 6 START ##
          <div class="project project-right parallax" id="project6" data-speed="0.3">

              <div class="flex proj-wrap p-wrap-right-3">

                  <div class="right-of-number">
                      <div class="image-container">
                  <img class="thumbnail static-image" src="assets/images/persistent-demo-thumbanil.png" loading="lazy" alt="Persistent demo button A/B test interface">
                 <img src="assets/images/sparkle-one.gif" alt="Animated GIF" class="animated-gif">
              </div>
              <div class="description-cont">
                  <p class="taxonomy">UX / UI</p>
                  <h3 class="section-header" >Persistent demo button case study</h3>
                  <p class="biriyani-light description">Evaluating the Impact of a 'Book a Demo' Button on Engagement and Conversions  </p>
                  <a href="" class="gradient-button">View case study<span class="sr-only">: Persistent demo button</span></a>
                  </div>
                </div>
                <div class="number-col"><img class="number no-6" src="assets/images/0-6.svg" loading="lazy" alt=""></div>
              </div>
          </div>
          ## PROJECT 6 END ##-->
      </div>
      <!--right column end-->
  </section>
      <span class="anchor"></span>

    <section id="reveal-elements-mobile" class="projects" aria-labelledby="projects-heading-m">
      <h2 id="projects-heading-m" class="sr-only">Projects</h2>
      <!--left column start-->
      <div class="column">
           <!--## PROJECT 1 ##-->
          <div class="project project-left parallax" id="project1-m" data-speed="0.3">

              <div class="flex proj-wrap p-wrap-left-1">
                  <div class="number-col"><img class="number no-1" src="assets/images/0-1.svg" loading="lazy" alt=""></div>
                  <div class="right-of-number">
                      <div class="image-container">
                  <img class="thumbnail static-image" src="assets/images/cynergy-screenshots-thumbnail.png" loading="lazy" alt="Redesigned CoStar Group intranet homepage and navigation screens">
                 <!-- <img src="assets/images/sparkle-one.gif" alt="Animated GIF" class="animated-gif">-->
              </div>
              <div class="description-cont">
                  <p class="taxonomy">UX RESEARCH & DESIGN</p>
                  <h3 class="section-header">Global intranet redesign: Built around tasks, not teams</h3>
                  <p class="biriyani-light description">I rebuilt CoStar Group’s intranet navigation and homepage around the tasks 7,000+ employees actually come to do, not the org chart.</p>
                  <a href="pages/cynergy-ia-redesign" class="gradient-button">View case study<span class="sr-only">: Cynergy IA Redesign</span></a>
                </div>
                </div>
              </div>
          </div>
            <!--## PROJECT 2 ##-->
          <div class="project project-right parallax" id="project2-m" data-speed="0.35">
            <div class="proj-wrap p-wrap-right-1">
              <img class="number no-2" src="assets/images/0-2.svg" loading="lazy" alt="">
        <br>
        <div class="image-container">
        <img class="thumbnail-left thumb static-image" src="assets/images/funds-thumbnail.png" loading="lazy" alt="CoStar Funds Information campaign landing page design">
        <!-- <img src="assets/images/sparkle-one.gif" alt="Animated GIF" class="animated-gif">-->
      </div>
      <div class="description-cont">
      <p class="taxonomy">DIGITAL DESIGN&nbsp;&nbsp;|&nbsp;&nbsp;MARKETING</p>
        <h3 class="section-header">Funds information campaign</h3>
        <p class="biriyani-light description">Concept, design and development of a campaign promoting CoStar's new Funds Information product  feature which became our top-performing campaign of&nbsp;2024.  </p>
      <a href="pages/funds-campaign" class="gradient-button">View case study<span class="sr-only">: Funds information campaign</span></a>
      </div>
  </div>
          </div>
          <!--## PROJECT 3 ##-->
          <div class="project project-left parallax" id="project3-m" data-speed="0.2">

              <div class="proj-wrap p-wrap-left-2">
                  <img class="number no-3" src="assets/images/0-3.svg" loading="lazy" alt="">
            <br>
            <div class="image-container">
            <img class="thumbnail-left thumb static-image" src="assets/images/budgie-thumbnail.png" loading="lazy" alt="Budgie app showing a smart shopping list interface">
            <!-- <img src="assets/images/sparkle-one.gif" alt="Animated GIF" class="animated-gif">-->
          </div>
          <div class="description-cont">
          <p class="taxonomy">UX DESIGN</p>
            <h3 class="section-header">Budgie: Shop smarter. Spend&nbsp;less.</h3>
              <p class="biriyani-light description ">How market research and UX strategy informed the design of a budget-driven shopping assistant.  </p>
              <a href="pages/budgie" class="gradient-button">View case study<span class="sr-only">: Budgie, your budget buddy</span></a>
              </div>
      </div>
          </div>
           <!--## PROJECT 4 ##-->
          <div class="project project-right parallax" id="project4-m" data-speed="0.35">
              <div class="proj-wrap p-wrap-right-2">
                <img class="number no-4" src="assets/images/0-4.svg" loading="lazy" alt="">
          <br>
          <div class="image-container">
          <img class="thumbnail-left thumb static-image" src="assets/images/costar-mockup-browser.png" loading="lazy" alt="CoStar redesigned website shown in a browser mockup">
          <!-- <img src="assets/images/sparkle-one.gif" alt="Animated GIF" class="animated-gif">-->
        </div>
        <div class="description-cont">
        <p class="taxonomy">WEB DESIGN & DEVELOPMENT</p>
          <h3 class="section-header">CoStar website redesign</h3>
          <p class="biriyani-light description" >Redesign and rebuild of CoStar's website, refreshing the look and feel in line with the company's updated brand identity. Focused on modernising the visual design and enhancing the overall user experience.  </p>
        <a href="pages/costar-reskin" class="gradient-button">View case study<span class="sr-only">: CoStar website redesign</span></a>
        </div>
    </div>
            </div>
            <!--## PROJECT 5 ##-->
            <div class="project project-left parallax" id="project5-m" data-speed="0.3">

              <div class="flex proj-wrap p-wrap-left-3">
                  <div class="number-col"><img class="number no-5" src="assets/images/0-5.svg" loading="lazy" alt=""></div>
                  <div class="right-of-number">
                      <div class="image-container">
                  <img class="thumbnail static-image" src="assets/images/demo-form-thumbnail.png" loading="lazy" alt="Sales form UI with country selection dropdown and autocomplete">
                 <!-- <img src="assets/images/sparkle-one.gif" alt="Animated GIF" class="animated-gif">-->
              </div>
              <div class="description-cont">
                  <p class="taxonomy">UX DEVELOPMENT</p>
                  <h3 class="section-header">Sales Capture Forms - Country Selection feature</h3>
                  <p class="biriyani-light description ">An addition of a comprehensive country selection list paired with an autocomplete feature to streamline the form filling process, improving quality of leads and location data captured.  </p>
                  <a href="pages/form-optimisation" class="gradient-button">View case study<span class="sr-only">: Sales Capture Forms country selection</span></a>
                  </div>
                </div>
              </div>
          </div>

      </div>
  </section>
    `;
  }
}

customElements.define("projects-section", ProjectsSection);
